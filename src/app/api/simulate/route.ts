import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { askConversation } from "@/lib/claude";
import { buildScenarioSystemPrompt, buildDebriefPrompt } from "@/lib/comm-prompts";
import { SCENARIOS, FRAMEWORKS } from "@/lib/comm-frameworks";
import { rateLimit } from "@/lib/rate-limit";

const MessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(2000),
});

const RequestSchema = z.object({
  scenarioId: z.string(),
  messages: z.array(MessageSchema).min(1).max(20),
  action: z.enum(["respond", "debrief"]),
});

const limiter = rateLimit({ windowMs: 60_000, max: 10 });

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  if (!limiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const input = RequestSchema.safeParse(body);
    if (!input.success) {
      return NextResponse.json({ error: "Invalid request parameters", details: input.error.flatten() }, { status: 400 });
    }

    const { scenarioId, messages, action } = input.data;
    const scenario = SCENARIOS.find(s => s.id === scenarioId);
    if (!scenario) {
      return NextResponse.json({ error: "Unknown scenario" }, { status: 400 });
    }

    if (action === "respond") {
      const systemPrompt = buildScenarioSystemPrompt(scenario);
      const response = await askConversation(systemPrompt, messages, "sonnet", 512);

      return NextResponse.json({
        message: response.text,
        _cost: {
          usd: response.cost,
          model: response.model,
          inputTokens: response.inputTokens,
          outputTokens: response.outputTokens,
        },
      });
    }

    // action === "debrief"
    const relevantFrameworks = FRAMEWORKS.filter(f =>
      scenario.relevantFrameworks.includes(f.id)
    );
    const chatMessages = messages.map(m => ({
      role: m.role as "user" | "assistant",
      content: m.content,
      timestamp: Date.now(),
    }));
    const debriefPrompt = buildDebriefPrompt(chatMessages, scenario, relevantFrameworks);
    const response = await askConversation(
      "You are an expert communication coach. Respond only with valid JSON.",
      [{ role: "user", content: debriefPrompt }],
      "sonnet",
      2048,
    );

    const jsonMatch = response.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json({
      ...parsed,
      _cost: {
        usd: response.cost,
        model: response.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
      },
    });
  } catch (error) {
    console.error("Simulate error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { askConversation } from "@/lib/claude";
import { buildTechniqueAnalysisPrompt, buildFrameworkDrillPrompt } from "@/lib/comm-prompts";
import { FRAMEWORKS } from "@/lib/comm-frameworks";
import { rateLimit } from "@/lib/rate-limit";

const AnalyzeRequestSchema = z.object({
  mode: z.enum(["conversation", "drill"]),
  // For conversation mode
  userMessage: z.string().max(2000).optional(),
  conversationContext: z.string().max(3000).optional(),
  relevantFrameworkIds: z.array(z.string()).optional(),
  // For drill mode
  frameworkId: z.string().optional(),
  userResponse: z.string().max(3000).optional(),
  scenarioPrompt: z.string().max(1000).optional(),
});

const limiter = rateLimit({ windowMs: 60_000, max: 20 });

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  if (!limiter.check(ip)) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const input = AnalyzeRequestSchema.safeParse(body);
    if (!input.success) {
      return NextResponse.json({ error: "Invalid request parameters", details: input.error.flatten() }, { status: 400 });
    }

    const { mode } = input.data;

    if (mode === "conversation") {
      const { userMessage, conversationContext, relevantFrameworkIds } = input.data;
      if (!userMessage || !conversationContext) {
        return NextResponse.json({ error: "userMessage and conversationContext are required for conversation mode" }, { status: 400 });
      }

      const frameworks = FRAMEWORKS.filter(f =>
        relevantFrameworkIds?.includes(f.id)
      );
      const prompt = buildTechniqueAnalysisPrompt(userMessage, conversationContext, frameworks);
      const response = await askConversation(
        "You are a communication technique analyst. Respond only with valid JSON.",
        [{ role: "user", content: prompt }],
        "haiku",
        1024,
      );

      const jsonMatch = response.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
      }

      const parsed = JSON.parse(jsonMatch[0]);
      return NextResponse.json({
        techniques: parsed.techniques || [],
        _cost: {
          usd: response.cost,
          model: response.model,
          inputTokens: response.inputTokens,
          outputTokens: response.outputTokens,
        },
      });
    }

    // mode === "drill"
    const { frameworkId, userResponse, scenarioPrompt } = input.data;
    if (!frameworkId || !userResponse || !scenarioPrompt) {
      return NextResponse.json({ error: "frameworkId, userResponse, and scenarioPrompt are required for drill mode" }, { status: 400 });
    }

    const framework = FRAMEWORKS.find(f => f.id === frameworkId);
    if (!framework) {
      return NextResponse.json({ error: "Unknown framework" }, { status: 400 });
    }

    const prompt = buildFrameworkDrillPrompt(framework, userResponse, scenarioPrompt);
    const response = await askConversation(
      "You are an expert communication framework coach. Respond only with valid JSON.",
      [{ role: "user", content: prompt }],
      "sonnet",
      1536,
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
    console.error("Analyze error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Failed to analyze" }, { status: 500 });
  }
}

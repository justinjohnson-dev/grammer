import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { askConversation } from "@/lib/claude";
import { buildSpeechAnalysisPrompt } from "@/lib/comm-prompts";
import { rateLimit } from "@/lib/rate-limit";

const RequestSchema = z.object({
  text: z.string().min(50).max(5000),
  context: z.enum(["toast", "pitch", "presentation", "general"]).optional().default("general"),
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

    const { text, context } = input.data;
    const prompt = buildSpeechAnalysisPrompt(text, context);
    const response = await askConversation(
      "You are an expert speech and communication coach. Respond only with valid JSON.",
      [{ role: "user", content: prompt }],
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
    console.error("Speech analysis error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Failed to analyze speech" }, { status: 500 });
  }
}

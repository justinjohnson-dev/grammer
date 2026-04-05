import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { askClaudeHaiku } from "@/lib/claude";
import { explainWordPrompt } from "@/lib/prompts";
import { PartOfSpeech } from "@/types";
import { rateLimit } from "@/lib/rate-limit";

const RequestSchema = z.object({
  word: z.string().min(1).max(100),
  sentence: z.string().min(1).max(500),
  correctPos: z.enum([
    "noun", "verb", "adjective", "adverb", "pronoun",
    "article", "preposition", "conjunction", "interjection",
  ]),
});

const limiter = rateLimit({ windowMs: 60_000, max: 30 });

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
    const { word, sentence, correctPos } = input.data;

    const prompt = explainWordPrompt(word, sentence, correctPos as PartOfSpeech);
    const response = await askClaudeHaiku(prompt);

    return NextResponse.json({
      explanation: response.text,
      _cost: {
        usd: response.cost,
        model: response.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
      },
    });
  } catch (error) {
    console.error("Explain error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Failed to generate explanation" },
      { status: 500 }
    );
  }
}

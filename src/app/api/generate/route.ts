import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { askClaudeOpus } from "@/lib/claude";
import { generateSentencesPrompt } from "@/lib/prompts";
import { PartOfSpeech, Sentence } from "@/types";
import { rateLimit } from "@/lib/rate-limit";

const RequestSchema = z.object({
  topic: z.enum([
    "noun", "verb", "adjective", "adverb", "pronoun",
    "article", "preposition", "conjunction", "interjection", "all",
  ]).optional().default("all"),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional().default("beginner"),
  count: z.number().int().min(1).max(10).optional().default(3),
});

const SentenceSchema = z.object({
  sentences: z.array(z.object({
    text: z.string(),
    words: z.array(z.object({
      word: z.string(),
      pos: z.enum([
        "noun", "verb", "adjective", "adverb", "pronoun",
        "article", "preposition", "conjunction", "interjection",
      ]),
    })),
  })),
});

const limiter = rateLimit({ windowMs: 60_000, max: 15 });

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
    const { topic, difficulty, count } = input.data;

    const prompt = generateSentencesPrompt(topic as PartOfSpeech | "all", difficulty, count);
    const response = await askClaudeOpus(prompt);

    // Extract JSON from response (Claude sometimes wraps in markdown code blocks)
    const jsonMatch = response.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

    const parsed = SentenceSchema.safeParse(JSON.parse(jsonMatch[0]));
    if (!parsed.success) {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

    return NextResponse.json({
      ...parsed.data,
      _cost: {
        usd: response.cost,
        model: response.model,
        inputTokens: response.inputTokens,
        outputTokens: response.outputTokens,
      },
    });
  } catch (error) {
    console.error("Generate error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Failed to generate sentences" },
      { status: 500 }
    );
  }
}

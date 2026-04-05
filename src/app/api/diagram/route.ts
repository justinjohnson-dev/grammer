import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { askClaudeSonnet } from "@/lib/claude";
import { diagramSentencePrompt } from "@/lib/prompts";
import { rateLimit } from "@/lib/rate-limit";

const RequestSchema = z.object({
  sentence: z.string().min(1).max(500),
});

const DiagramSchema = z.object({
  sentence: z.string(),
  nodes: z.array(z.object({
    id: z.string(),
    label: z.string(),
    role: z.string(),
    pos: z.enum([
      "noun", "verb", "adjective", "adverb", "pronoun",
      "article", "preposition", "conjunction", "interjection",
    ]),
  })),
  edges: z.array(z.object({
    id: z.string(),
    source: z.string(),
    target: z.string(),
    label: z.string(),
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

    const prompt = diagramSentencePrompt(input.data.sentence);
    const response = await askClaudeSonnet(prompt);

    const jsonMatch = response.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: "Failed to parse AI response" }, { status: 500 });
    }

    const parsed = DiagramSchema.safeParse(JSON.parse(jsonMatch[0]));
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
    console.error("Diagram error:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "Failed to generate diagram" },
      { status: 500 }
    );
  }
}

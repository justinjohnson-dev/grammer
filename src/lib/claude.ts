import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

type Model = "opus" | "sonnet" | "haiku";

const MODEL_IDS: Record<Model, string> = {
  opus: "claude-opus-4-6",
  sonnet: "claude-sonnet-4-6",
  haiku: "claude-haiku-4-5-20251001",
};

// Price per million tokens (USD)
const PRICING: Record<Model, { input: number; output: number }> = {
  opus: { input: 15, output: 75 },
  sonnet: { input: 3, output: 15 },
  haiku: { input: 0.80, output: 4 },
};

export interface ClaudeResponse {
  text: string;
  cost: number;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

async function ask(prompt: string, model: Model): Promise<ClaudeResponse> {
  const anthropic = getClient();
  const message = await anthropic.messages.create({
    model: MODEL_IDS[model],
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  if (block.type !== "text") {
    throw new Error("Unexpected response format from Claude");
  }

  const inputTokens = message.usage.input_tokens;
  const outputTokens = message.usage.output_tokens;
  const pricing = PRICING[model];
  const cost =
    (inputTokens / 1_000_000) * pricing.input +
    (outputTokens / 1_000_000) * pricing.output;

  return {
    text: block.text,
    cost,
    model: MODEL_IDS[model],
    inputTokens,
    outputTokens,
  };
}

/** Opus — use for generation where POS accuracy is critical */
export async function askClaudeOpus(prompt: string): Promise<ClaudeResponse> {
  return ask(prompt, "opus");
}

/** Haiku — use for explanations (fast, cheap, conversational) */
export async function askClaudeHaiku(prompt: string): Promise<ClaudeResponse> {
  return ask(prompt, "haiku");
}

/** Sonnet — use for diagram parsing (good balance) */
export async function askClaudeSonnet(prompt: string): Promise<ClaudeResponse> {
  return ask(prompt, "sonnet");
}

/** Multi-turn conversation with system prompt — use for Communication Dojo */
export async function askConversation(
  system: string,
  messages: { role: "user" | "assistant"; content: string }[],
  model: Model,
  maxTokens: number = 1024,
): Promise<ClaudeResponse> {
  const anthropic = getClient();
  const message = await anthropic.messages.create({
    model: MODEL_IDS[model],
    max_tokens: maxTokens,
    system,
    messages,
  });

  const block = message.content[0];
  if (block.type !== "text") {
    throw new Error("Unexpected response format from Claude");
  }

  const inputTokens = message.usage.input_tokens;
  const outputTokens = message.usage.output_tokens;
  const pricing = PRICING[model];
  const cost =
    (inputTokens / 1_000_000) * pricing.input +
    (outputTokens / 1_000_000) * pricing.output;

  return {
    text: block.text,
    cost,
    model: MODEL_IDS[model],
    inputTokens,
    outputTokens,
  };
}

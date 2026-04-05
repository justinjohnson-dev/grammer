import { Difficulty, PartOfSpeech } from "@/types";
import { POS_LABELS } from "./grammar";

export function generateSentencesPrompt(
  topic: PartOfSpeech | "all",
  difficulty: Difficulty,
  count: number = 3
): string {
  const topicInstruction =
    topic === "all"
      ? "Include a variety of parts of speech"
      : `Focus on words that are ${POS_LABELS[topic]}s. Make sure each sentence has at least 2 ${POS_LABELS[topic]}s.`;

  const difficultyInstruction = {
    beginner: "Use simple, short sentences (5-8 words). Use common everyday vocabulary.",
    intermediate: "Use moderately complex sentences (8-14 words). Include some compound structures.",
    advanced: "Use complex sentences (12-20 words) with subordinate clauses, varied vocabulary, and nuanced grammar.",
  }[difficulty];

  return `Generate exactly ${count} English sentences for a grammar learning quiz.

${difficultyInstruction}
${topicInstruction}

For each sentence, tag every word with its part of speech. Use ONLY these tags: noun, verb, adjective, adverb, pronoun, article, preposition, conjunction, interjection.

Respond with ONLY valid JSON in this exact format:
{
  "sentences": [
    {
      "text": "The quick brown fox jumps over the lazy dog.",
      "words": [
        {"word": "The", "pos": "article"},
        {"word": "quick", "pos": "adjective"},
        {"word": "brown", "pos": "adjective"},
        {"word": "fox", "pos": "noun"},
        {"word": "jumps", "pos": "verb"},
        {"word": "over", "pos": "preposition"},
        {"word": "the", "pos": "article"},
        {"word": "lazy", "pos": "adjective"},
        {"word": "dog", "pos": "noun"}
      ]
    }
  ]
}

CRITICAL RULES FOR ACCURACY:
- Strip punctuation from individual words (period, comma, etc. should not be included in the "word" field)
- Every word in the sentence must be tagged
- The words array must match the sentence exactly in order
- Double-check every single tag before responding. A word's POS depends on how it is USED in the sentence, not what it "usually" is.
- Common traps to watch for:
  - "run", "walk", "play", "cook", "cat", "dog" etc. are NOUNS when used as subjects/objects ("The cat sat"), VERBS when used as actions ("I cat around" is wrong — don't force unusual usages)
  - "to" is a PREPOSITION when followed by a noun phrase ("to the park"), but part of an infinitive verb when followed by a verb ("to run")
  - "a", "an", "the" are always ARTICLES
  - Possessive pronouns like "my", "your", "his", "her" are PRONOUNS (not adjectives)
- Use clear, unambiguous sentences where each word has an obvious POS. Avoid sentences where the tagging would be debatable.
- Accuracy is paramount — this is a learning tool and wrong tags will teach students incorrectly.`;
}

export function explainWordPrompt(word: string, sentence: string, correctPos: PartOfSpeech): string {
  return `A student is learning English grammar. They are trying to identify parts of speech in sentences.

The sentence is: "${sentence}"
The word in question is: "${word}"
The correct part of speech is: ${POS_LABELS[correctPos]}

Explain in 2-3 simple sentences why "${word}" is a ${POS_LABELS[correctPos]} in this context. Use language a beginner can understand. If the word could be a different part of speech in other contexts, briefly mention that too.

IMPORTANT: Respond with plain text only. Do NOT use any markdown formatting — no headers (##), no bold (**), no bullets, no special formatting. Just plain sentences.`;
}

export function diagramSentencePrompt(sentence: string): string {
  return `Parse the following English sentence into a grammatical diagram structure.

Sentence: "${sentence}"

Return ONLY valid JSON in this exact format:
{
  "sentence": "${sentence}",
  "nodes": [
    {"id": "1", "label": "word or phrase", "role": "subject|predicate|object|modifier|complement|determiner", "pos": "noun|verb|adjective|adverb|pronoun|article|preposition|conjunction|interjection"}
  ],
  "edges": [
    {"id": "e1", "source": "1", "target": "2", "label": "relationship type"}
  ]
}

Rules:
- Create a node for each meaningful word or tightly coupled phrase
- Use edges to show grammatical relationships (subject_of, object_of, modifies, determines, etc.)
- The root should typically be the main verb
- Keep the structure clear and educational`;
}

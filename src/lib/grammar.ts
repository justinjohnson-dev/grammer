import { PartOfSpeech, Difficulty } from "@/types";

export const POS_COLORS: Record<PartOfSpeech, { bg: string; text: string; border: string }> = {
  [PartOfSpeech.Noun]: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-300" },
  [PartOfSpeech.Verb]: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300" },
  [PartOfSpeech.Adjective]: { bg: "bg-green-100", text: "text-green-800", border: "border-green-300" },
  [PartOfSpeech.Adverb]: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-300" },
  [PartOfSpeech.Pronoun]: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-300" },
  [PartOfSpeech.Article]: { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-300" },
  [PartOfSpeech.Preposition]: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
  [PartOfSpeech.Conjunction]: { bg: "bg-pink-100", text: "text-pink-800", border: "border-pink-300" },
  [PartOfSpeech.Interjection]: { bg: "bg-teal-100", text: "text-teal-800", border: "border-teal-300" },
};

export const POS_LABELS: Record<PartOfSpeech, string> = {
  [PartOfSpeech.Noun]: "Noun",
  [PartOfSpeech.Verb]: "Verb",
  [PartOfSpeech.Adjective]: "Adjective",
  [PartOfSpeech.Adverb]: "Adverb",
  [PartOfSpeech.Pronoun]: "Pronoun",
  [PartOfSpeech.Article]: "Article",
  [PartOfSpeech.Preposition]: "Preposition",
  [PartOfSpeech.Conjunction]: "Conjunction",
  [PartOfSpeech.Interjection]: "Interjection",
};

export const ALL_POS = Object.values(PartOfSpeech);

/** Topics ordered by learning progression */
export const TOPIC_ORDER: PartOfSpeech[] = [
  PartOfSpeech.Article,
  PartOfSpeech.Noun,
  PartOfSpeech.Pronoun,
  PartOfSpeech.Verb,
  PartOfSpeech.Adjective,
  PartOfSpeech.Adverb,
  PartOfSpeech.Preposition,
  PartOfSpeech.Conjunction,
  PartOfSpeech.Interjection,
];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const MASTERY_THRESHOLD = 0.8;
export const MIN_ATTEMPTS_FOR_MASTERY = 10;

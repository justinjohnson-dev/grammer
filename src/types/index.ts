export enum PartOfSpeech {
  Noun = "noun",
  Verb = "verb",
  Adjective = "adjective",
  Adverb = "adverb",
  Pronoun = "pronoun",
  Article = "article",
  Preposition = "preposition",
  Conjunction = "conjunction",
  Interjection = "interjection",
}

export interface TaggedWord {
  word: string;
  pos: PartOfSpeech;
}

export interface Sentence {
  text: string;
  words: TaggedWord[];
}

export interface QuizQuestion {
  sentence: Sentence;
  /** Index of the word the user needs to identify (null = tag all words) */
  targetWordIndex: number | null;
}

export interface QuizAnswer {
  wordIndex: number;
  word?: string;
  selectedPos: PartOfSpeech | null;
  correctPos: PartOfSpeech;
}

export interface QuizResult {
  answers: QuizAnswer[];
  score: number;
  total: number;
  timestamp: number;
  topic: PartOfSpeech | "all";
  difficulty: Difficulty;
}

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface TopicProgress {
  totalAttempts: number;
  correctAnswers: number;
  accuracy: number;
  mastered: boolean; // accuracy >= 80% with at least 10 attempts
}

export interface UserProgress {
  level: number;
  topicProgress: Record<PartOfSpeech, TopicProgress>;
  quizHistory: QuizResult[];
  totalQuizzes: number;
  streak: number;
  lastQuizDate: string | null;
}

export interface DiagramNode {
  id: string;
  label: string;
  role: string; // "subject", "predicate", "object", "modifier", etc.
  pos: PartOfSpeech;
}

export interface DiagramEdge {
  id: string;
  source: string;
  target: string;
  label: string; // relationship type
}

export interface SentenceDiagram {
  sentence: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

// === Communication Dojo Types ===

export type CommunicationDimension =
  | "empathy"
  | "clarity"
  | "persuasion"
  | "storytelling"
  | "activeListening"
  | "assertiveness";

export type ScenarioCategory =
  | "networking"
  | "interview"
  | "date"
  | "meeting"
  | "toast"
  | "coldOutreach"
  | "conflict"
  | "comforting";

export interface Scenario {
  id: string;
  category: ScenarioCategory;
  title: string;
  description: string;
  personaName: string;
  personaRole: string;
  personaBehavior: string;
  openingLine: string;
  maxExchanges: number;
  relevantFrameworks: string[];
  difficulty: Difficulty;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface TechniqueDetection {
  frameworkId: string;
  frameworkName: string;
  type: "applied" | "missed";
  detail: string;
  quote?: string;
}

export interface DimensionScore {
  dimension: CommunicationDimension;
  score: number;
  reasoning: string;
}

export interface ScenarioResult {
  id: string;
  scenarioId: string;
  messages: ChatMessage[];
  techniqueDetections: TechniqueDetection[];
  dimensionScores: DimensionScore[];
  overallScore: number;
  suggestions: string[];
  timestamp: number;
}

export interface FrameworkComponent {
  key: string;
  label: string;
  description: string;
  evaluationCriteria: string;
}

export interface FrameworkDefinition {
  id: string;
  name: string;
  acronym?: string;
  components: FrameworkComponent[];
  description: string;
  exampleScenario: string;
  category: "smallTalk" | "professional" | "feedback" | "conflict" | "speaking" | "listening";
}

export interface ComponentEvaluation {
  componentKey: string;
  score: number;
  feedback: string;
  passed: boolean;
}

export interface FrameworkDrillResult {
  id: string;
  frameworkId: string;
  prompt: string;
  userResponse: string;
  componentEvaluations: ComponentEvaluation[];
  overallScore: number;
  timestamp: number;
}

export interface SpeechAnalysisResult {
  id: string;
  userText: string;
  structureAnalysis: {
    detectedStructure: string;
    structureScore: number;
    breakdown: string;
  };
  openingAnalysis: {
    type: string;
    score: number;
    feedback: string;
  };
  closingAnalysis: {
    type: string;
    score: number;
    feedback: string;
  };
  storytellingAnalysis: {
    hasArc: boolean;
    sensoryDetails: boolean;
    score: number;
    feedback: string;
  };
  techniqueDensity: {
    principleId: string;
    principleName: string;
    present: boolean;
    evidence?: string;
  }[];
  overallScore: number;
  suggestions: string[];
  timestamp: number;
}

export interface CommunicationProgress {
  scenariosCompleted: number;
  scenarioHistory: ScenarioResult[];
  drillsCompleted: number;
  drillHistory: FrameworkDrillResult[];
  speechesAnalyzed: number;
  speechHistory: SpeechAnalysisResult[];
  frameworkUsageCounts: Record<string, number>;
  dimensionAverages: Record<CommunicationDimension, number>;
  streak: number;
  lastSessionDate: string | null;
}

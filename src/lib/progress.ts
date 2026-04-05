"use client";

import {
  PartOfSpeech,
  UserProgress,
  TopicProgress,
  QuizResult,
} from "@/types";
import { MASTERY_THRESHOLD, MIN_ATTEMPTS_FOR_MASTERY, TOPIC_ORDER } from "./grammar";

const STORAGE_KEY = "grammer-progress";

function defaultTopicProgress(): TopicProgress {
  return { totalAttempts: 0, correctAnswers: 0, accuracy: 0, mastered: false };
}

function defaultProgress(): UserProgress {
  const topicProgress = {} as Record<PartOfSpeech, TopicProgress>;
  for (const pos of Object.values(PartOfSpeech)) {
    topicProgress[pos] = defaultTopicProgress();
  }
  return {
    level: 1,
    topicProgress,
    quizHistory: [],
    totalQuizzes: 0,
    streak: 0,
    lastQuizDate: null,
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") return defaultProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    return JSON.parse(raw) as UserProgress;
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function recordQuizResult(result: QuizResult): UserProgress {
  const progress = loadProgress();
  progress.quizHistory.push(result);
  progress.totalQuizzes += 1;

  // Update streak
  const today = new Date().toISOString().split("T")[0];
  if (progress.lastQuizDate === today) {
    // Same day, streak unchanged
  } else {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    progress.streak = progress.lastQuizDate === yesterday ? progress.streak + 1 : 1;
  }
  progress.lastQuizDate = today;

  // Update per-topic accuracy
  for (const answer of result.answers) {
    const topic = answer.correctPos;
    const tp = progress.topicProgress[topic];
    tp.totalAttempts += 1;
    if (answer.selectedPos === answer.correctPos) {
      tp.correctAnswers += 1;
    }
    tp.accuracy = tp.totalAttempts > 0 ? tp.correctAnswers / tp.totalAttempts : 0;
    tp.mastered =
      tp.accuracy >= MASTERY_THRESHOLD && tp.totalAttempts >= MIN_ATTEMPTS_FOR_MASTERY;
  }

  // Recalculate level based on mastered topics
  const masteredCount = TOPIC_ORDER.filter((pos) => progress.topicProgress[pos].mastered).length;
  progress.level = masteredCount + 1;

  saveProgress(progress);
  return progress;
}

export function getWeakTopics(progress: UserProgress): PartOfSpeech[] {
  return Object.entries(progress.topicProgress)
    .filter(([, tp]) => tp.totalAttempts >= 5 && tp.accuracy < MASTERY_THRESHOLD)
    .sort(([, a], [, b]) => a.accuracy - b.accuracy)
    .map(([pos]) => pos as PartOfSpeech);
}

export function getNextTopic(progress: UserProgress): PartOfSpeech {
  // Return first non-mastered topic in learning order
  for (const pos of TOPIC_ORDER) {
    if (!progress.topicProgress[pos].mastered) return pos;
  }
  return PartOfSpeech.Noun; // All mastered — loop back
}

export function resetProgress(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

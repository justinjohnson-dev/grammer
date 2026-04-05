"use client";

import {
  CommunicationProgress,
  CommunicationDimension,
  ScenarioResult,
  FrameworkDrillResult,
  SpeechAnalysisResult,
} from "@/types";
import { ALL_DIMENSIONS } from "./comm-frameworks";

const STORAGE_KEY = "grammer-comm-progress";

function defaultDimensionAverages(): Record<CommunicationDimension, number> {
  const averages = {} as Record<CommunicationDimension, number>;
  for (const dim of ALL_DIMENSIONS) {
    averages[dim] = 0;
  }
  return averages;
}

function defaultCommProgress(): CommunicationProgress {
  return {
    scenariosCompleted: 0,
    scenarioHistory: [],
    drillsCompleted: 0,
    drillHistory: [],
    speechesAnalyzed: 0,
    speechHistory: [],
    frameworkUsageCounts: {},
    dimensionAverages: defaultDimensionAverages(),
    streak: 0,
    lastSessionDate: null,
  };
}

export function loadCommProgress(): CommunicationProgress {
  if (typeof window === "undefined") return defaultCommProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultCommProgress();
    return JSON.parse(raw) as CommunicationProgress;
  } catch {
    return defaultCommProgress();
  }
}

export function saveCommProgress(progress: CommunicationProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function updateStreak(progress: CommunicationProgress): void {
  const today = new Date().toISOString().split("T")[0];
  if (progress.lastSessionDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  progress.streak = progress.lastSessionDate === yesterday ? progress.streak + 1 : 1;
  progress.lastSessionDate = today;
}

function recalcDimensionAverages(progress: CommunicationProgress): void {
  if (progress.scenarioHistory.length === 0) return;
  const sums = defaultDimensionAverages();
  const counts = defaultDimensionAverages();
  for (const result of progress.scenarioHistory) {
    for (const ds of result.dimensionScores) {
      sums[ds.dimension] += ds.score;
      counts[ds.dimension] += 1;
    }
  }
  for (const dim of ALL_DIMENSIONS) {
    progress.dimensionAverages[dim] = counts[dim] > 0 ? Math.round(sums[dim] / counts[dim]) : 0;
  }
}

export function recordScenarioResult(result: ScenarioResult): CommunicationProgress {
  const progress = loadCommProgress();
  progress.scenarioHistory.push(result);
  progress.scenariosCompleted += 1;

  // Track framework usage
  for (const td of result.techniqueDetections) {
    if (td.type === "applied") {
      progress.frameworkUsageCounts[td.frameworkId] =
        (progress.frameworkUsageCounts[td.frameworkId] || 0) + 1;
    }
  }

  recalcDimensionAverages(progress);
  updateStreak(progress);
  saveCommProgress(progress);
  return progress;
}

export function recordDrillResult(result: FrameworkDrillResult): CommunicationProgress {
  const progress = loadCommProgress();
  progress.drillHistory.push(result);
  progress.drillsCompleted += 1;

  progress.frameworkUsageCounts[result.frameworkId] =
    (progress.frameworkUsageCounts[result.frameworkId] || 0) + 1;

  updateStreak(progress);
  saveCommProgress(progress);
  return progress;
}

export function recordSpeechResult(result: SpeechAnalysisResult): CommunicationProgress {
  const progress = loadCommProgress();
  progress.speechHistory.push(result);
  progress.speechesAnalyzed += 1;
  updateStreak(progress);
  saveCommProgress(progress);
  return progress;
}

export function resetCommProgress(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getTopFrameworks(progress: CommunicationProgress, count: number = 3): string[] {
  return Object.entries(progress.frameworkUsageCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, count)
    .map(([id]) => id);
}

export function getTechniqueDiversity(progress: CommunicationProgress, totalFrameworks: number): number {
  const uniqueUsed = Object.keys(progress.frameworkUsageCounts).length;
  return totalFrameworks > 0 ? uniqueUsed / totalFrameworks : 0;
}

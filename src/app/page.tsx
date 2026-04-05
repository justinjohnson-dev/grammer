"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserProgress, PartOfSpeech, CommunicationProgress } from "@/types";
import { loadProgress, getWeakTopics, getNextTopic } from "@/lib/progress";
import { loadCommProgress, getTechniqueDiversity } from "@/lib/comm-progress";
import { POS_LABELS, POS_COLORS, TOPIC_ORDER } from "@/lib/grammar";
import { FRAMEWORKS } from "@/lib/comm-frameworks";
import ProgressBar from "@/components/ProgressBar";
import RadarChart from "@/components/communicate/RadarChart";
import { CostBadge } from "@/components/CostTracker";

export default function Home() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [commProgress, setCommProgress] = useState<CommunicationProgress | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    setCommProgress(loadCommProgress());
  }, []);

  if (!progress) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="animate-shimmer h-8 w-40 rounded" />
            <div className="animate-shimmer h-4 w-72 mt-2 rounded" />
          </div>
        </header>
        <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-shimmer h-20 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-shimmer h-28 rounded-2xl" />
            ))}
          </div>
          <div className="animate-shimmer h-64 rounded-2xl" />
        </main>
      </div>
    );
  }

  const weakTopics = getWeakTopics(progress);
  const nextTopic = getNextTopic(progress);
  const totalCorrect = Object.values(progress.topicProgress).reduce(
    (sum, tp) => sum + tp.correctAnswers,
    0
  );
  const totalAttempts = Object.values(progress.topicProgress).reduce(
    (sum, tp) => sum + tp.totalAttempts,
    0
  );
  const overallAccuracy = totalAttempts > 0 ? totalCorrect / totalAttempts : 0;
  const masteredCount = TOPIC_ORDER.filter(
    (pos) => progress.topicProgress[pos].mastered
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-6 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Grammer</h1>
            <p className="text-gray-500 mt-1">Master English grammar with AI-powered exercises</p>
          </div>
          <CostBadge />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 stagger-children">
          {[
            { label: "Level", value: progress.level.toString() },
            { label: "Quizzes", value: progress.totalQuizzes.toString() },
            { label: "Streak", value: `${progress.streak} day${progress.streak !== 1 ? "s" : ""}` },
            { label: "Accuracy", value: totalAttempts > 0 ? `${Math.round(overallAccuracy * 100)}%` : "\u2014" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center animate-slide-up hover:scale-[1.02] hover:shadow-md transition-transform cursor-default"
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-xs text-gray-500 uppercase font-medium mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
          <Link
            href="/quiz"
            className="flex flex-col items-center gap-3 p-6 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 hover:scale-[1.01] transition-all shadow-md animate-slide-up"
            style={{ "--i": 0 } as React.CSSProperties}
          >
            <span className="text-3xl">📝</span>
            <span className="font-semibold text-lg">Start Quiz</span>
            <span className="text-blue-200 text-sm">
              Next: {POS_LABELS[nextTopic]}
            </span>
          </Link>

          {weakTopics.length > 0 && (
            <Link
              href="/quiz"
              className="flex flex-col items-center gap-3 p-6 bg-amber-500 text-white rounded-2xl hover:bg-amber-600 hover:scale-[1.01] transition-all shadow-md animate-slide-up"
              style={{ "--i": 1 } as React.CSSProperties}
            >
              <span className="text-3xl">💪</span>
              <span className="font-semibold text-lg">Practice Weak Areas</span>
              <span className="text-amber-100 text-sm">
                {weakTopics
                  .slice(0, 2)
                  .map((t) => POS_LABELS[t])
                  .join(", ")}
              </span>
            </Link>
          )}

          <Link
            href="/diagram"
            className="flex flex-col items-center gap-3 p-6 bg-white border-2 border-gray-200 rounded-2xl hover:border-blue-300 hover:shadow-md hover:scale-[1.01] transition-all text-gray-900 animate-slide-up"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            <span className="text-3xl">🌳</span>
            <span className="font-semibold text-lg">Sentence Diagram</span>
            <span className="text-gray-500 text-sm">Visualize grammar structure</span>
          </Link>

          <Link
            href="/communicate"
            className="flex flex-col items-center gap-3 p-6 bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-2xl hover:from-indigo-700 hover:to-violet-700 hover:scale-[1.01] transition-all shadow-md animate-slide-up"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <span className="text-3xl">🎭</span>
            <span className="font-semibold text-lg">Communication Dojo</span>
            <span className="text-indigo-200 text-sm">Master the art of conversation</span>
          </Link>
        </div>

        {/* Topic Progress */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-fade-in" style={{ "--delay": 200 } as React.CSSProperties}>
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Topic Mastery ({masteredCount}/{TOPIC_ORDER.length})
          </h2>
          <div className="space-y-3">
            {TOPIC_ORDER.map((pos, i) => {
              const tp = progress.topicProgress[pos];
              return (
                <ProgressBar
                  key={pos}
                  label={`${POS_LABELS[pos]}${tp.mastered ? " \u2713" : ""}`}
                  value={tp.accuracy}
                  index={i}
                  colorClass={
                    tp.mastered
                      ? "bg-emerald-500"
                      : tp.accuracy >= 0.5
                      ? "bg-yellow-500"
                      : tp.totalAttempts > 0
                      ? "bg-red-400"
                      : "bg-gray-300"
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Communication Progress */}
        {commProgress && (commProgress.scenariosCompleted > 0 || commProgress.drillsCompleted > 0 || commProgress.speechesAnalyzed > 0) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-fade-in" style={{ "--delay": 300 } as React.CSSProperties}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Communication Progress</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Scenarios", value: commProgress.scenariosCompleted },
                    { label: "Drills", value: commProgress.drillsCompleted },
                    { label: "Speeches", value: commProgress.speechesAnalyzed },
                    { label: "Diversity", value: `${Math.round(getTechniqueDiversity(commProgress, FRAMEWORKS.length) * 100)}%` },
                  ].map(stat => (
                    <div key={stat.label} className="text-center p-2 bg-gray-50 rounded-lg">
                      <div className="text-lg font-bold text-gray-900">{stat.value}</div>
                      <div className="text-xs text-gray-500">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-center">
                <RadarChart scores={commProgress.dimensionAverages} size={180} />
              </div>
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {progress.quizHistory.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-fade-in" style={{ "--delay": 400 } as React.CSSProperties}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Quizzes</h2>
            <div className="space-y-2 stagger-children">
              {progress.quizHistory
                .slice(-5)
                .reverse()
                .map((quiz, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 animate-slide-up"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        {quiz.topic === "all" ? "Mixed" : POS_LABELS[quiz.topic as PartOfSpeech]}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">
                        {new Date(quiz.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-semibold ${
                        quiz.score / quiz.total >= 0.8
                          ? "text-emerald-600"
                          : quiz.score / quiz.total >= 0.5
                          ? "text-yellow-600"
                          : "text-red-500"
                      }`}
                    >
                      {quiz.score}/{quiz.total}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

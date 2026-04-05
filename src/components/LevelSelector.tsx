"use client";

import { useState } from "react";
import { PartOfSpeech, Difficulty } from "@/types";
import { POS_LABELS, POS_COLORS, TOPIC_ORDER } from "@/lib/grammar";

interface LevelSelectorProps {
  onSelect: (topic: PartOfSpeech | "all", difficulty: Difficulty) => void;
  topicAccuracy: Record<PartOfSpeech, number>;
}

const DIFFICULTY_INFO: { key: Difficulty; label: string; desc: string; emoji: string }[] = [
  { key: "beginner", label: "Beginner", desc: "Simple sentences with common, everyday words", emoji: "🌱" },
  { key: "intermediate", label: "Intermediate", desc: "Standard complexity with varied vocabulary", emoji: "📘" },
  { key: "advanced", label: "Advanced", desc: "Complex sentences with nuanced word usage", emoji: "🎯" },
];

export default function LevelSelector({ onSelect, topicAccuracy }: LevelSelectorProps) {
  const [step, setStep] = useState<"topic" | "difficulty">("topic");
  const [selectedTopic, setSelectedTopic] = useState<PartOfSpeech | "all">("all");

  function pickTopic(topic: PartOfSpeech | "all") {
    setSelectedTopic(topic);
    setStep("difficulty");
  }

  if (step === "difficulty") {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <button
          onClick={() => setStep("topic")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors"
        >
          <span>&larr;</span>
          <span>Back to topics</span>
        </button>

        <h2 className="text-xl font-bold text-gray-900 mb-1">Choose Difficulty</h2>
        <p className="text-sm text-gray-500 mb-6">
          {selectedTopic === "all"
            ? "All Parts of Speech"
            : POS_LABELS[selectedTopic]}
        </p>

        <div className="space-y-3 stagger-children">
          {DIFFICULTY_INFO.map((diff, i) => (
            <button
              key={diff.key}
              onClick={() => onSelect(selectedTopic, diff.key)}
              className="w-full p-5 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all text-left flex items-center gap-4 animate-slide-up"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="text-3xl">{diff.emoji}</span>
              <div>
                <div className="font-semibold text-gray-900">{diff.label}</div>
                <div className="text-sm text-gray-500">{diff.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Choose a Topic</h2>

      {/* All topics mixed */}
      <button
        onClick={() => pickTopic("all")}
        className="w-full mb-4 p-4 rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-md transition-all text-left animate-slide-up"
      >
        <div className="font-semibold text-gray-900">All Parts of Speech</div>
        <div className="text-sm text-gray-500">Mixed practice across all categories</div>
      </button>

      {/* Individual topics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-children">
        {TOPIC_ORDER.map((pos, i) => {
          const accuracy = topicAccuracy[pos];
          const colors = POS_COLORS[pos];
          return (
            <button
              key={pos}
              onClick={() => pickTopic(pos)}
              className={`p-4 rounded-xl border-2 ${colors.border} hover:shadow-md transition-all text-left ${colors.bg} animate-slide-up`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="flex items-center justify-between">
                <span className={`font-semibold ${colors.text}`}>{POS_LABELS[pos]}</span>
                {accuracy > 0 && (
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      accuracy >= 0.8
                        ? "bg-emerald-200 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {Math.round(accuracy * 100)}%
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

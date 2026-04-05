"use client";

import { QuizAnswer } from "@/types";
import { POS_LABELS } from "@/lib/grammar";

interface QuizResultsProps {
  answers: QuizAnswer[];
  score: number;
  total: number;
  onNext: () => void;
  onHome: () => void;
}

export default function QuizResults({ answers, score, total, onNext, onHome }: QuizResultsProps) {
  const percentage = Math.round((score / total) * 100);
  const incorrect = answers.filter((a) => a.selectedPos !== a.correctPos);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 max-w-lg mx-auto text-center animate-scale-in">
      <div className="text-6xl mb-4 animate-pop" style={{ "--delay": 200 } as React.CSSProperties}>
        {percentage >= 80 ? "\ud83c\udf89" : percentage >= 50 ? "\ud83d\udcaa" : "\ud83d\udcda"}
      </div>

      <h2
        className="text-2xl font-bold text-gray-900 mb-2 animate-fade-in"
        style={{ "--delay": 300 } as React.CSSProperties}
      >
        {score} / {total} correct
      </h2>

      <div
        className="w-full bg-gray-200 rounded-full h-3 mb-4 animate-fade-in"
        style={{ "--delay": 400 } as React.CSSProperties}
      >
        <div
          className={`h-3 rounded-full ${
            percentage >= 80
              ? "bg-emerald-500"
              : percentage >= 50
              ? "bg-yellow-500"
              : "bg-red-500"
          }`}
          style={{
            width: `${percentage}%`,
            animation: "count-up-bar 0.8s ease-out 0.5s both",
          }}
        />
      </div>

      <p
        className="text-gray-600 mb-6 animate-fade-in"
        style={{ "--delay": 500 } as React.CSSProperties}
      >
        {percentage}% accuracy
      </p>

      {incorrect.length > 0 && (
        <div
          className="text-left mb-6 animate-fade-in"
          style={{ "--delay": 600 } as React.CSSProperties}
        >
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Review mistakes</h3>
          <div className="space-y-1.5 stagger-children">
            {incorrect.map((a, i) => (
              <div
                key={i}
                className="text-sm text-gray-700 flex items-center gap-1.5 animate-slide-up"
                style={{ "--i": i } as React.CSSProperties}
              >
                {a.word && (
                  <span className="font-medium text-gray-900">&quot;{a.word}&quot;</span>
                )}
                <span className="text-red-500 line-through">
                  {a.selectedPos ? POS_LABELS[a.selectedPos] : "skipped"}
                </span>
                <span className="text-gray-400">&rarr;</span>
                <span className="text-emerald-600 font-medium">{POS_LABELS[a.correctPos]}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        className="flex gap-3 justify-center animate-fade-in"
        style={{ "--delay": 700 } as React.CSSProperties}
      >
        <button
          onClick={onHome}
          className="px-5 py-2.5 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
        >
          Home
        </button>
        <button
          onClick={onNext}
          className="px-5 py-2.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium"
        >
          Next Quiz
        </button>
      </div>
    </div>
  );
}

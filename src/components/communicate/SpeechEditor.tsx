"use client";

import { useState } from "react";
import { useCost } from "@/components/CostTracker";

interface SpeechEditorProps {
  onAnalysisComplete: (result: Record<string, unknown>) => void;
  onBack: () => void;
}

const CONTEXTS = [
  { key: "toast" as const, label: "Toast / Short Speech", emoji: "🥂" },
  { key: "pitch" as const, label: "Business Pitch", emoji: "🚀" },
  { key: "presentation" as const, label: "Presentation", emoji: "📊" },
  { key: "general" as const, label: "General", emoji: "🎤" },
];

export default function SpeechEditor({ onAnalysisComplete, onBack }: SpeechEditorProps) {
  const [text, setText] = useState("");
  const [context, setContext] = useState<"toast" | "pitch" | "presentation" | "general">("general");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { addCost } = useCost();

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleAnalyze = async () => {
    if (text.trim().length < 50 || isAnalyzing) return;
    setIsAnalyzing(true);

    try {
      const res = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, context }),
      });
      const data = await res.json();
      if (data._cost) addCost(data._cost);
      if (data.error) throw new Error(data.error);
      onAnalysisComplete(data);
    } catch (err) {
      console.error("Speech analysis error:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <button
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
      >
        &larr; Back to modes
      </button>

      <div>
        <h3 className="text-lg font-bold text-gray-900">Speech Craft Lab</h3>
        <p className="text-sm text-gray-500 mt-1">
          Write a speech, toast, or pitch and get AI analysis on structure, storytelling, and technique.
        </p>
      </div>

      {/* Context selector */}
      <div>
        <label className="text-xs font-medium text-gray-500 uppercase mb-2 block">Type of Speech</label>
        <div className="flex gap-2 flex-wrap">
          {CONTEXTS.map(c => (
            <button
              key={c.key}
              onClick={() => setContext(c.key)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all cursor-pointer ${
                context === c.key
                  ? "bg-violet-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Text editor */}
      <div>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Write your speech here. Include an opening, a body with stories or arguments, and a strong closing. Minimum 50 characters."
          rows={10}
          disabled={isAnalyzing}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl resize-y focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-sm disabled:opacity-50 text-gray-900 placeholder:text-gray-400"
        />
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-400">
            {wordCount} words · {text.length} characters
            {text.length > 0 && text.length < 50 && (
              <span className="text-amber-500 ml-2">Need at least 50 characters</span>
            )}
          </span>
          <button
            onClick={handleAnalyze}
            disabled={text.trim().length < 50 || isAnalyzing}
            className="px-5 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium cursor-pointer"
          >
            {isAnalyzing ? "Analyzing..." : "Analyze Speech"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SentenceDiagram, PartOfSpeech } from "@/types";
import DiagramTree from "@/components/DiagramTree";
import { POS_LABELS } from "@/lib/grammar";
import { useCost, CostBadge } from "@/components/CostTracker";

export default function DiagramPage() {
  const router = useRouter();
  const { addCost } = useCost();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [diagram, setDiagram] = useState<SentenceDiagram | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const MAX_SENTENCE_LENGTH = 500;

  async function handleDiagram() {
    if (!input.trim() || input.length > MAX_SENTENCE_LENGTH) return;
    setLoading(true);
    setError(null);
    setDiagram(null);
    setExplanation(null);

    try {
      const res = await fetch("/api/diagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence: input.trim() }),
      });
      const data = await res.json();
      if (data._cost) addCost(data._cost);

      if (data.error) {
        setError(data.error);
      } else {
        setDiagram(data);
      }
    } catch {
      setError("Failed to generate diagram. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleNodeClick(_id: string, label: string, pos: PartOfSpeech) {
    setExplanation("Loading...");
    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          word: label,
          sentence: input,
          correctPos: pos,
        }),
      });
      const data = await res.json();
      if (data._cost) addCost(data._cost);
      setExplanation(data.explanation);
    } catch {
      setExplanation("Could not load explanation.");
    }
  }

  const exampleSentences = [
    "The quick brown fox jumps over the lazy dog.",
    "She carefully opened the mysterious old box.",
    "Birds sing beautifully in the tall trees during spring.",
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="text-lg font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Grammer
          </button>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Sentence Diagram</span>
            <CostBadge />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        <div className="animate-fade-in">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Sentence Diagramming</h1>
          <p className="text-gray-600 mb-6">
            Enter a sentence to see its grammatical structure visualized as a tree diagram.
            Click any node to learn more about it.
          </p>
        </div>

        {/* Input */}
        <div className="flex gap-3 mb-4 animate-slide-up" style={{ "--delay": 100 } as React.CSSProperties}>
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_SENTENCE_LENGTH))}
              onKeyDown={(e) => e.key === "Enter" && handleDiagram()}
              maxLength={MAX_SENTENCE_LENGTH}
              placeholder="Type a sentence..."
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none text-gray-900 transition-all"
            />
            {input.length > MAX_SENTENCE_LENGTH * 0.8 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                {input.length}/{MAX_SENTENCE_LENGTH}
              </span>
            )}
          </div>
          <button
            onClick={handleDiagram}
            disabled={loading || !input.trim()}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
              loading || !input.trim()
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md hover:scale-[1.02]"
            }`}
          >
            {loading ? "Analyzing..." : "Diagram"}
          </button>
        </div>

        {/* Example sentences */}
        {!diagram && !loading && (
          <div className="mb-8 animate-fade-in" style={{ "--delay": 200 } as React.CSSProperties}>
            <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Try an example</p>
            <div className="flex flex-wrap gap-2 stagger-children">
              {exampleSentences.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setInput(s)}
                  className="text-sm px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-all hover:shadow-sm animate-slide-up"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Skeleton loading */}
        {loading && (
          <div className="animate-fade-in">
            <div className="animate-shimmer h-4 w-64 mb-4 rounded" />
            <div className="animate-shimmer h-[500px] w-full rounded-2xl mb-4" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 animate-slide-up">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Diagram */}
        {diagram && (
          <div className="animate-fade-in">
            <div className="mb-4">
              <p className="text-sm text-gray-500">
                Click on any node to learn why it has that grammatical role.
              </p>
            </div>
            <DiagramTree diagram={diagram} onNodeClick={handleNodeClick} />

            {/* Explanation */}
            {explanation && (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 animate-slide-up">
                <div className="flex justify-between items-start">
                  <p className="text-sm text-blue-700">{explanation}</p>
                  <button
                    onClick={() => setExplanation(null)}
                    className="text-blue-400 hover:text-blue-600 ml-4 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

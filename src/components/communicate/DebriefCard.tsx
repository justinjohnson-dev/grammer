"use client";

import { DimensionScore, TechniqueDetection } from "@/types";
import CommunicationScore from "./CommunicationScore";

interface DebriefCardProps {
  dimensionScores: DimensionScore[];
  overallScore: number;
  techniqueDetections: TechniqueDetection[];
  suggestions: string[];
  onTryAgain: () => void;
  onHome: () => void;
}

export default function DebriefCard({
  dimensionScores,
  overallScore,
  techniqueDetections,
  suggestions,
  onTryAgain,
  onHome,
}: DebriefCardProps) {
  const applied = techniqueDetections.filter(d => d.type === "applied");
  const missed = techniqueDetections.filter(d => d.type === "missed");

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900">Conversation Debrief</h2>
        <p className="text-gray-500 mt-1">Here&apos;s how you did</p>
      </div>

      {/* Scores */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <CommunicationScore scores={dimensionScores} overallScore={overallScore} />
      </div>

      {/* Techniques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {applied.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-emerald-600 mb-3">
              Techniques You Used ({applied.length})
            </h3>
            <div className="space-y-2">
              {applied.map((d, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-emerald-500 mt-0.5">&#10003;</span>
                  <div>
                    <span className="text-sm font-medium text-gray-800">{d.frameworkName}</span>
                    <p className="text-xs text-gray-500">{d.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {missed.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-bold text-amber-600 mb-3">
              Opportunities Missed ({missed.length})
            </h3>
            <div className="space-y-2">
              {missed.map((d, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-amber-400 mt-0.5">&#9679;</span>
                  <div>
                    <span className="text-sm font-medium text-gray-800">{d.frameworkName}</span>
                    <p className="text-xs text-gray-500">{d.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-violet-50 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-indigo-900 mb-3">Coach&apos;s Notes</h3>
          <div className="space-y-2">
            {suggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-indigo-400 mt-0.5 text-sm">{i + 1}.</span>
                <p className="text-sm text-indigo-800">{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-center">
        <button
          onClick={onTryAgain}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium cursor-pointer"
        >
          Try Another Scenario
        </button>
        <button
          onClick={onHome}
          className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium cursor-pointer"
        >
          Home
        </button>
      </div>
    </div>
  );
}

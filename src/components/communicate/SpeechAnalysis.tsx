"use client";

import { SpeechAnalysisResult } from "@/types";

interface SpeechAnalysisProps {
  result: SpeechAnalysisResult;
  onTryAgain: () => void;
  onBack: () => void;
}

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 71 ? "bg-emerald-100 text-emerald-700" :
    score >= 51 ? "bg-sky-100 text-sky-700" :
    score >= 31 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700";
  return <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${color}`}>{score}</span>;
}

export default function SpeechAnalysis({ result, onTryAgain, onBack }: SpeechAnalysisProps) {
  const principlesPresent = result.techniqueDensity.filter(t => t.present).length;
  const principlesTotal = result.techniqueDensity.length;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Overall score */}
      <div className="text-center">
        <div className={`text-4xl font-bold ${
          result.overallScore >= 71 ? "text-emerald-600" :
          result.overallScore >= 51 ? "text-violet-600" :
          result.overallScore >= 31 ? "text-amber-600" : "text-red-500"
        }`}>
          {result.overallScore}
        </div>
        <div className="text-sm text-gray-500 mt-1">Overall Speech Score</div>
      </div>

      {/* Structure */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-slide-up" style={{ "--i": 0 } as React.CSSProperties}>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-bold text-gray-900">Structure</h4>
          <ScoreBadge score={result.structureAnalysis.structureScore} />
        </div>
        <div className="text-xs font-medium text-violet-600 mb-1">
          Detected: {result.structureAnalysis.detectedStructure}
        </div>
        <p className="text-xs text-gray-600">{result.structureAnalysis.breakdown}</p>
      </div>

      {/* Opening & Closing */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-slide-up" style={{ "--i": 1 } as React.CSSProperties}>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-bold text-gray-900">Opening</h4>
            <ScoreBadge score={result.openingAnalysis.score} />
          </div>
          <div className="text-xs font-medium text-gray-500 mb-1">
            Type: {result.openingAnalysis.type.replace(/_/g, " ")}
          </div>
          <p className="text-xs text-gray-600">{result.openingAnalysis.feedback}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-slide-up" style={{ "--i": 2 } as React.CSSProperties}>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-bold text-gray-900">Closing</h4>
            <ScoreBadge score={result.closingAnalysis.score} />
          </div>
          <div className="text-xs font-medium text-gray-500 mb-1">
            Type: {result.closingAnalysis.type.replace(/_/g, " ")}
          </div>
          <p className="text-xs text-gray-600">{result.closingAnalysis.feedback}</p>
        </div>
      </div>

      {/* Storytelling */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-slide-up" style={{ "--i": 3 } as React.CSSProperties}>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-bold text-gray-900">Storytelling</h4>
          <ScoreBadge score={result.storytellingAnalysis.score} />
        </div>
        <div className="flex gap-3 mb-2">
          <span className={`text-xs px-2 py-0.5 rounded-full ${result.storytellingAnalysis.hasArc ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
            {result.storytellingAnalysis.hasArc ? "Has narrative arc" : "No narrative arc"}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${result.storytellingAnalysis.sensoryDetails ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
            {result.storytellingAnalysis.sensoryDetails ? "Sensory details" : "No sensory details"}
          </span>
        </div>
        <p className="text-xs text-gray-600">{result.storytellingAnalysis.feedback}</p>
      </div>

      {/* Technique Density — 10 Universals */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 animate-slide-up" style={{ "--i": 4 } as React.CSSProperties}>
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-gray-900">10 Universal Principles</h4>
          <span className="text-xs font-medium text-gray-500">{principlesPresent}/{principlesTotal} present</span>
        </div>
        <div className="space-y-2">
          {result.techniqueDensity.map(t => (
            <div key={t.principleId} className="flex items-start gap-2">
              <span className={`mt-0.5 text-sm ${t.present ? "text-emerald-500" : "text-gray-300"}`}>
                {t.present ? "●" : "○"}
              </span>
              <div>
                <span className={`text-xs font-medium ${t.present ? "text-gray-800" : "text-gray-400"}`}>
                  {t.principleName}
                </span>
                {t.present && t.evidence && (
                  <p className="text-xs text-gray-500 italic">&ldquo;{t.evidence}&rdquo;</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Suggestions */}
      {result.suggestions.length > 0 && (
        <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-2xl p-5">
          <h4 className="text-sm font-bold text-violet-900 mb-3">Improvement Suggestions</h4>
          <div className="space-y-2">
            {result.suggestions.map((s, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-violet-400 mt-0.5 text-sm">{i + 1}.</span>
                <p className="text-sm text-violet-800">{s}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 justify-center pt-2">
        <button
          onClick={onTryAgain}
          className="px-5 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors font-medium cursor-pointer"
        >
          Write Another
        </button>
        <button
          onClick={onBack}
          className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium cursor-pointer"
        >
          Home
        </button>
      </div>
    </div>
  );
}

"use client";

import { DimensionScore, CommunicationDimension } from "@/types";
import { DIMENSION_LABELS, DIMENSION_COLORS } from "@/lib/comm-frameworks";

interface CommunicationScoreProps {
  scores: DimensionScore[];
  overallScore: number;
}

function getScoreLabel(score: number): string {
  if (score >= 86) return "Exceptional";
  if (score >= 71) return "Strong";
  if (score >= 51) return "Competent";
  if (score >= 31) return "Developing";
  return "Beginning";
}

function getScoreColor(score: number): string {
  if (score >= 71) return "text-emerald-600";
  if (score >= 51) return "text-sky-600";
  if (score >= 31) return "text-amber-600";
  return "text-red-500";
}

export default function CommunicationScore({ scores, overallScore }: CommunicationScoreProps) {
  return (
    <div className="space-y-4">
      {/* Overall */}
      <div className="text-center mb-6">
        <div className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>
          {overallScore}
        </div>
        <div className="text-sm text-gray-500 mt-1">{getScoreLabel(overallScore)}</div>
      </div>

      {/* Per-dimension */}
      <div className="space-y-3">
        {scores.map((ds, i) => {
          const dim = ds.dimension as CommunicationDimension;
          const colors = DIMENSION_COLORS[dim];
          return (
            <div key={dim} className="animate-slide-up" style={{ "--i": i } as React.CSSProperties}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-700">
                  {DIMENSION_LABELS[dim]}
                </span>
                <span className={`text-xs font-semibold ${getScoreColor(ds.score)}`}>
                  {ds.score}
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${colors.bg} transition-all duration-700 ease-out`}
                  style={{ width: `${ds.score}%` }}
                />
              </div>
              <div className="text-xs text-gray-400 mt-0.5">{ds.reasoning}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

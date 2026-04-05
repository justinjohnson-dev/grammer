"use client";

import { TechniqueDetection } from "@/types";

interface TechniqueSidebarProps {
  detections: TechniqueDetection[];
  isAnalyzing: boolean;
}

export default function TechniqueSidebar({ detections, isAnalyzing }: TechniqueSidebarProps) {
  const applied = detections.filter(d => d.type === "applied");
  const missed = detections.filter(d => d.type === "missed");

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 animate-fade-in">
      <h4 className="text-sm font-bold text-gray-900 mb-3">Technique Tracker</h4>

      {isAnalyzing && (
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
          <div className="animate-shimmer w-3 h-3 rounded-full" />
          Analyzing...
        </div>
      )}

      {detections.length === 0 && !isAnalyzing && (
        <p className="text-xs text-gray-400">
          Techniques you use will appear here as you chat.
        </p>
      )}

      {applied.length > 0 && (
        <div className="mb-4">
          <div className="text-xs font-medium text-emerald-600 uppercase mb-2">Used</div>
          <div className="space-y-2">
            {applied.map((d, i) => (
              <div key={`a-${i}`} className="flex items-start gap-2 animate-slide-up" style={{ "--i": i } as React.CSSProperties}>
                <span className="text-emerald-500 mt-0.5 flex-shrink-0">&#10003;</span>
                <div>
                  <div className="text-xs font-medium text-gray-800">{d.frameworkName}</div>
                  <div className="text-xs text-gray-500">{d.detail}</div>
                  {d.quote && (
                    <div className="text-xs text-indigo-500 mt-0.5 italic">&ldquo;{d.quote}&rdquo;</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {missed.length > 0 && (
        <div>
          <div className="text-xs font-medium text-amber-600 uppercase mb-2">Try Next</div>
          <div className="space-y-2">
            {missed.map((d, i) => (
              <div key={`m-${i}`} className="flex items-start gap-2 animate-slide-up" style={{ "--i": i } as React.CSSProperties}>
                <span className="text-amber-400 mt-0.5 flex-shrink-0">&#9679;</span>
                <div>
                  <div className="text-xs font-medium text-gray-800">{d.frameworkName}</div>
                  <div className="text-xs text-gray-500">{d.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface CostEntry {
  model: string;
  usd: number;
  inputTokens: number;
  outputTokens: number;
  timestamp: number;
}

interface CostContextType {
  totalCost: number;
  sessionCosts: CostEntry[];
  addCost: (cost: { usd: number; model: string; inputTokens: number; outputTokens: number }) => void;
}

const CostContext = createContext<CostContextType>({
  totalCost: 0,
  sessionCosts: [],
  addCost: () => {},
});

export function useCost() {
  return useContext(CostContext);
}

export function CostProvider({ children }: { children: ReactNode }) {
  const [sessionCosts, setSessionCosts] = useState<CostEntry[]>([]);

  const addCost = useCallback(
    (cost: { usd: number; model: string; inputTokens: number; outputTokens: number }) => {
      setSessionCosts((prev) => [
        ...prev,
        { ...cost, timestamp: Date.now() },
      ]);
    },
    []
  );

  const totalCost = sessionCosts.reduce((sum, c) => sum + c.usd, 0);

  return (
    <CostContext value={{ totalCost, sessionCosts, addCost }}>
      {children}
    </CostContext>
  );
}

/** Small pill that shows running session cost — place in headers */
export function CostBadge() {
  const { totalCost, sessionCosts } = useCost();
  const [expanded, setExpanded] = useState(false);

  if (sessionCosts.length === 0) return null;

  const formatCost = (usd: number) => {
    if (usd < 0.001) return "<$0.001";
    if (usd < 0.01) return `$${usd.toFixed(4)}`;
    return `$${usd.toFixed(3)}`;
  };

  const modelLabel = (model: string) => {
    if (model.includes("opus")) return "Opus";
    if (model.includes("sonnet")) return "Sonnet";
    if (model.includes("haiku")) return "Haiku";
    return model;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-xs font-medium text-gray-600"
      >
        <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        {formatCost(totalCost)}
      </button>

      {/* Expanded breakdown */}
      {expanded && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setExpanded(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 bg-white rounded-xl shadow-xl border border-gray-200 p-4 w-72 animate-scale-in">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-gray-900">Session API Cost</h4>
              <span className="text-sm font-bold text-gray-900">{formatCost(totalCost)}</span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {sessionCosts.map((entry, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-gray-50 last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded font-medium ${
                      entry.model.includes("opus")
                        ? "bg-purple-100 text-purple-700"
                        : entry.model.includes("sonnet")
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {modelLabel(entry.model)}
                    </span>
                    <span className="text-gray-400">
                      {entry.inputTokens + entry.outputTokens} tok
                    </span>
                  </div>
                  <span className="text-gray-600 font-medium">{formatCost(entry.usd)}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-2 border-t border-gray-100 text-[11px] text-gray-400">
              {sessionCosts.length} request{sessionCosts.length !== 1 ? "s" : ""} this session
            </div>
          </div>
        </>
      )}
    </div>
  );
}

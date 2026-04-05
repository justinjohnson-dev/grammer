"use client";

import { useState, useCallback } from "react";
import { FrameworkDefinition, ComponentEvaluation } from "@/types";
import { useCost } from "@/components/CostTracker";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";

interface FrameworkDrillProps {
  framework: FrameworkDefinition;
  onComplete: (result: { componentEvaluations: ComponentEvaluation[]; overallScore: number }) => void;
  onBack: () => void;
}

export default function FrameworkDrill({ framework, onComplete, onBack }: FrameworkDrillProps) {
  const [response, setResponse] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const handleVoiceResult = useCallback((transcript: string) => {
    setResponse(prev => prev ? `${prev} ${transcript}` : transcript);
  }, []);

  const handleInterimResult = useCallback((transcript: string) => {
    setResponse(prev => {
      const base = prev.replace(/ \[listening\.\.\.\]$/, "");
      return base ? `${base} ${transcript}` : transcript;
    });
  }, []);

  const { isListening, isSupported, error: voiceError, toggleListening } = useSpeechRecognition({
    onResult: handleVoiceResult,
    onInterimResult: handleInterimResult,
    continuous: false,
  });
  const [results, setResults] = useState<{ componentEvaluations: ComponentEvaluation[]; overallScore: number } | null>(null);
  const { addCost } = useCost();

  const handleSubmit = async () => {
    if (!response.trim() || isEvaluating) return;
    setIsEvaluating(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "drill",
          frameworkId: framework.id,
          userResponse: response,
          scenarioPrompt: framework.exampleScenario,
        }),
      });
      const data = await res.json();
      if (data._cost) addCost(data._cost);
      if (data.error) throw new Error(data.error);

      const result = {
        componentEvaluations: data.componentEvaluations || [],
        overallScore: data.overallScore || 0,
      };
      setResults(result);
      onComplete(result);
    } catch (err) {
      console.error("Drill evaluation error:", err);
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <button
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
      >
        &larr; Back to frameworks
      </button>

      {/* Framework header */}
      <div className="bg-teal-50 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          {framework.acronym && (
            <span className="text-sm font-bold px-2.5 py-1 bg-teal-600 text-white rounded">
              {framework.acronym}
            </span>
          )}
          <h3 className="text-lg font-bold text-teal-900">{framework.name}</h3>
        </div>
        <p className="text-sm text-teal-700 mb-3">{framework.description}</p>
        <div className="flex gap-2 flex-wrap">
          {framework.components.map(c => (
            <div key={c.key} className="text-xs px-2 py-1 bg-white/70 rounded-lg">
              <span className="font-bold text-teal-700">{c.key}</span>
              <span className="text-teal-600"> = {c.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scenario prompt */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h4 className="text-xs font-bold text-gray-400 uppercase mb-2">Your Scenario</h4>
        <p className="text-sm text-gray-800">{framework.exampleScenario}</p>
      </div>

      {/* Response area */}
      {!results ? (
        <div className="space-y-3">
          <div className="relative">
            <textarea
              value={response}
              onChange={e => setResponse(e.target.value)}
              placeholder={`Write or speak your response using the ${framework.name} framework...`}
              rows={6}
              disabled={isEvaluating}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm disabled:opacity-50 text-gray-900 placeholder:text-gray-400"
            />
            {isSupported && (
              <button
                type="button"
                onClick={toggleListening}
                disabled={isEvaluating}
                className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  isListening
                    ? "bg-red-500 text-white"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                } disabled:opacity-50`}
                title={isListening ? "Stop recording" : "Speak your response"}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
              </button>
            )}
          </div>
          {isListening && (
            <div className="flex items-center gap-2 text-xs text-red-500">
              <div className="voice-pulse w-2 h-2 bg-red-500 rounded-full" />
              Listening... speak your response
            </div>
          )}
          {voiceError && (
            <div className="text-xs text-red-500">{voiceError}</div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">{response.length} characters</span>
            <button
              onClick={handleSubmit}
              disabled={!response.trim() || isEvaluating}
              className="px-5 py-2.5 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium cursor-pointer"
            >
              {isEvaluating ? "Evaluating..." : "Submit for Evaluation"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 animate-fade-in">
          {/* Overall score */}
          <div className="text-center">
            <div className={`text-4xl font-bold ${
              results.overallScore >= 71 ? "text-emerald-600" :
              results.overallScore >= 51 ? "text-sky-600" :
              results.overallScore >= 31 ? "text-amber-600" : "text-red-500"
            }`}>
              {results.overallScore}
            </div>
            <div className="text-sm text-gray-500 mt-1">Overall Score</div>
          </div>

          {/* Per-component results */}
          <div className="space-y-3 stagger-children">
            {results.componentEvaluations.map((evaluation, i) => {
              const component = framework.components.find(c => c.key === evaluation.componentKey);
              return (
                <div
                  key={evaluation.componentKey}
                  className={`p-4 rounded-xl border animate-slide-up ${
                    evaluation.passed
                      ? "bg-emerald-50 border-emerald-200"
                      : "bg-amber-50 border-amber-200"
                  }`}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${evaluation.passed ? "text-emerald-500" : "text-amber-500"}`}>
                        {evaluation.passed ? "✓" : "○"}
                      </span>
                      <span className="font-medium text-sm text-gray-800">
                        {component?.label || evaluation.componentKey}
                      </span>
                    </div>
                    <span className={`text-xs font-semibold ${
                      evaluation.passed ? "text-emerald-600" : "text-amber-600"
                    }`}>
                      {evaluation.score}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 ml-6">{evaluation.feedback}</p>
                </div>
              );
            })}
          </div>

          {/* Try again */}
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={() => { setResults(null); setResponse(""); }}
              className="px-5 py-2.5 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-medium cursor-pointer"
            >
              Try Again
            </button>
            <button
              onClick={onBack}
              className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium cursor-pointer"
            >
              Different Framework
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

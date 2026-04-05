"use client";

import { useState } from "react";
import { Scenario, ScenarioCategory } from "@/types";
import { SCENARIO_CATEGORIES, SCENARIOS } from "@/lib/comm-frameworks";

interface ScenarioSelectorProps {
  onSelect: (scenario: Scenario) => void;
  onBack: () => void;
}

export default function ScenarioSelector({ onSelect, onBack }: ScenarioSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<ScenarioCategory | null>(null);

  const filteredScenarios = selectedCategory
    ? SCENARIOS.filter(s => s.category === selectedCategory)
    : [];

  if (selectedCategory) {
    const cat = SCENARIO_CATEGORIES.find(c => c.key === selectedCategory)!;
    return (
      <div className="space-y-4 animate-fade-in">
        <button
          onClick={() => setSelectedCategory(null)}
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
        >
          &larr; Back to categories
        </button>
        <h3 className="text-lg font-bold text-gray-900">
          {cat.emoji} {cat.label} Scenarios
        </h3>
        <div className="grid grid-cols-1 gap-3 stagger-children">
          {filteredScenarios.map((scenario, i) => (
            <button
              key={scenario.id}
              onClick={() => onSelect(scenario)}
              className="text-left p-5 bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all animate-slide-up cursor-pointer"
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900">{scenario.title}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  scenario.difficulty === "beginner"
                    ? "bg-green-100 text-green-700"
                    : scenario.difficulty === "intermediate"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {scenario.difficulty}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{scenario.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span>{scenario.maxExchanges} exchanges</span>
                <span>·</span>
                <span>with {scenario.personaName}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
      >
        &larr; Back to modes
      </button>
      <h3 className="text-lg font-bold text-gray-900">Choose a Scenario</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 stagger-children">
        {SCENARIO_CATEGORIES.map((cat, i) => (
          <button
            key={cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all animate-slide-up cursor-pointer"
            style={{ "--i": i } as React.CSSProperties}
          >
            <span className="text-2xl">{cat.emoji}</span>
            <span className="font-medium text-gray-900 text-sm">{cat.label}</span>
            <span className="text-xs text-gray-500 text-center">{cat.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import { FrameworkDefinition } from "@/types";
import { FRAMEWORKS, FRAMEWORK_CATEGORY_LABELS } from "@/lib/comm-frameworks";

interface FrameworkSelectorProps {
  onSelect: (framework: FrameworkDefinition) => void;
  onBack: () => void;
}

export default function FrameworkSelector({ onSelect, onBack }: FrameworkSelectorProps) {
  const grouped = FRAMEWORKS.reduce<Record<string, FrameworkDefinition[]>>((acc, fw) => {
    if (!acc[fw.category]) acc[fw.category] = [];
    acc[fw.category].push(fw);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      <button
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
      >
        &larr; Back to modes
      </button>
      <h3 className="text-lg font-bold text-gray-900">Choose a Framework to Practice</h3>

      {Object.entries(grouped).map(([category, frameworks]) => (
        <div key={category}>
          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">
            {FRAMEWORK_CATEGORY_LABELS[category as FrameworkDefinition["category"]]}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger-children">
            {frameworks.map((fw, i) => (
              <button
                key={fw.id}
                onClick={() => onSelect(fw)}
                className="text-left p-4 bg-white rounded-xl border border-gray-200 hover:border-teal-300 hover:shadow-md transition-all animate-slide-up cursor-pointer"
                style={{ "--i": i } as React.CSSProperties}
              >
                <div className="flex items-center gap-2 mb-1">
                  {fw.acronym && (
                    <span className="text-xs font-bold px-2 py-0.5 bg-teal-100 text-teal-700 rounded">
                      {fw.acronym}
                    </span>
                  )}
                  <span className="font-medium text-gray-900 text-sm">{fw.name}</span>
                </div>
                <p className="text-xs text-gray-500 mb-2">{fw.description}</p>
                <div className="flex gap-1 flex-wrap">
                  {fw.components.map(c => (
                    <span key={c.key} className="text-xs px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded">
                      {c.label}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import { LEARNING_SECTIONS, LearningSection, LearningTopic } from "@/lib/comm-learning";
import { FRAMEWORKS } from "@/lib/comm-frameworks";

interface LearnLibraryProps {
  onBack: () => void;
  onPracticeFramework?: (frameworkId: string) => void;
}

export default function LearnLibrary({ onBack, onPracticeFramework }: LearnLibraryProps) {
  const [selectedSection, setSelectedSection] = useState<LearningSection | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<LearningTopic | null>(null);

  // Topic detail view
  if (selectedTopic && selectedSection) {
    return (
      <div className="space-y-5 animate-fade-in">
        <button
          onClick={() => setSelectedTopic(null)}
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
        >
          &larr; Back to {selectedSection.title}
        </button>

        <div>
          <h2 className="text-xl font-bold text-gray-900">{selectedTopic.title}</h2>
          {selectedTopic.subtitle && (
            <p className="text-sm text-gray-500 mt-1">{selectedTopic.subtitle}</p>
          )}
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="prose prose-sm max-w-none">
            {selectedTopic.content.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-sm text-gray-700 leading-relaxed mb-4 last:mb-0">
                {paragraph.split(/(\*\*.*?\*\*)/).map((part, j) => {
                  if (part.startsWith("**") && part.endsWith("**")) {
                    return <strong key={j} className="text-gray-900 font-semibold">{part.slice(2, -2)}</strong>;
                  }
                  return part;
                })}
              </p>
            ))}
          </div>
        </div>

        {/* Key Takeaway */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
          <div className="flex items-start gap-3">
            <span className="text-xl">💡</span>
            <div>
              <h4 className="text-sm font-bold text-amber-900 mb-1">Key Takeaway</h4>
              <p className="text-sm text-amber-800">{selectedTopic.keyTakeaway}</p>
            </div>
          </div>
        </div>

        {/* Source */}
        {selectedTopic.source && (
          <div className="text-xs text-gray-400 italic">
            Source: {selectedTopic.source}
          </div>
        )}

        {/* Practice CTA */}
        {selectedTopic.relatedFramework && onPracticeFramework && (
          <div className="bg-indigo-50 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-indigo-900">Ready to practice?</div>
              <div className="text-xs text-indigo-600">
                Drill the {FRAMEWORKS.find(f => f.id === selectedTopic.relatedFramework)?.name || "framework"} framework
              </div>
            </div>
            <button
              onClick={() => onPracticeFramework(selectedTopic.relatedFramework!)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Practice Now
            </button>
          </div>
        )}
      </div>
    );
  }

  // Section detail view (topic list)
  if (selectedSection) {
    return (
      <div className="space-y-5 animate-fade-in">
        <button
          onClick={() => setSelectedSection(null)}
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
        >
          &larr; Back to all sections
        </button>

        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {selectedSection.emoji} {selectedSection.title}
          </h2>
          <p className="text-sm text-gray-500 mt-1">{selectedSection.description}</p>
        </div>

        <div className="space-y-3 stagger-children">
          {selectedSection.topics.map((topic, i) => (
            <button
              key={topic.id}
              onClick={() => setSelectedTopic(topic)}
              className="w-full text-left p-5 bg-white rounded-xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all animate-slide-up cursor-pointer"
              style={{ "--i": i } as React.CSSProperties}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{topic.title}</h3>
                  {topic.subtitle && (
                    <p className="text-sm text-gray-500 mt-0.5">{topic.subtitle}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2 line-clamp-2">{topic.keyTakeaway}</p>
                </div>
                {topic.relatedFramework && (
                  <span className="text-xs px-2 py-0.5 bg-teal-100 text-teal-700 rounded ml-3 flex-shrink-0">
                    Drillable
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Section overview (main view)
  return (
    <div className="space-y-5 animate-fade-in">
      <button
        onClick={onBack}
        className="text-sm text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
      >
        &larr; Back to modes
      </button>

      <div>
        <h2 className="text-xl font-bold text-gray-900">Learn Communication</h2>
        <p className="text-sm text-gray-500 mt-1">
          Browse frameworks, techniques, and research — from small talk to stage presence to conflict resolution.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 stagger-children">
        {LEARNING_SECTIONS.map((section, i) => (
          <button
            key={section.id}
            onClick={() => setSelectedSection(section)}
            className="text-left p-5 bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-md transition-all animate-slide-up cursor-pointer"
            style={{ "--i": i } as React.CSSProperties}
          >
            <div className="text-3xl mb-3">{section.emoji}</div>
            <h3 className="font-semibold text-gray-900 text-lg">{section.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{section.description}</p>
            <div className="text-xs text-gray-400 mt-3">
              {section.topics.length} topic{section.topics.length !== 1 ? "s" : ""}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

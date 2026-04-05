"use client";

interface ModeSelectorProps {
  onSelect: (mode: "scenario" | "drill" | "speech" | "learn") => void;
}

const MODES = [
  {
    key: "scenario" as const,
    emoji: "🎭",
    title: "Scenario Simulator",
    description: "Practice real conversations with AI personas",
    detail: "Networking, interviews, tough talks, and more",
    color: "bg-indigo-600 hover:bg-indigo-700",
    textMuted: "text-indigo-200",
  },
  {
    key: "drill" as const,
    emoji: "⚡",
    title: "Framework Drills",
    description: "Master specific communication frameworks",
    detail: "FORD, STATE, NVC, STAR, and 11 more",
    color: "bg-teal-600 hover:bg-teal-700",
    textMuted: "text-teal-200",
  },
  {
    key: "speech" as const,
    emoji: "🎤",
    title: "Speech Craft Lab",
    description: "Write speeches and get expert AI analysis",
    detail: "Toasts, pitches, presentations",
    color: "bg-violet-600 hover:bg-violet-700",
    textMuted: "text-violet-200",
  },
  {
    key: "learn" as const,
    emoji: "📚",
    title: "Learn",
    description: "Study frameworks, techniques, and the science behind them",
    detail: "7 sections, 25+ topics from 20+ experts",
    color: "bg-amber-600 hover:bg-amber-700",
    textMuted: "text-amber-200",
  },
];

export default function ModeSelector({ onSelect }: ModeSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
      {MODES.map((mode, i) => (
        <button
          key={mode.key}
          onClick={() => onSelect(mode.key)}
          className={`flex flex-col items-center gap-3 p-6 ${mode.color} text-white rounded-2xl hover:scale-[1.01] transition-all shadow-md animate-slide-up text-center cursor-pointer`}
          style={{ "--i": i } as React.CSSProperties}
        >
          <span className="text-4xl">{mode.emoji}</span>
          <span className="font-semibold text-lg">{mode.title}</span>
          <span className="text-sm opacity-90">{mode.description}</span>
          <span className={`text-xs ${mode.textMuted}`}>{mode.detail}</span>
        </button>
      ))}
    </div>
  );
}

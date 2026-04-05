"use client";

import { PartOfSpeech } from "@/types";
import { POS_COLORS, POS_LABELS } from "@/lib/grammar";

interface WordTagProps {
  word: string;
  correctPos: PartOfSpeech;
  selectedPos: PartOfSpeech | null;
  onFocus: () => void;
  revealed: boolean;
  index?: number;
  focused: boolean;
}

export default function WordTag({
  word,
  correctPos,
  selectedPos,
  onFocus,
  revealed,
  index = 0,
  focused,
}: WordTagProps) {
  const isCorrect = selectedPos === correctPos;
  const showResult = revealed && selectedPos !== null;

  let wordClass =
    "px-4 py-2.5 rounded-xl text-base font-medium transition-all duration-200 border-2 select-none";

  if (!revealed) {
    if (selectedPos) {
      const colors = POS_COLORS[selectedPos];
      wordClass += ` ${colors.bg} ${colors.text} ${colors.border}`;
    } else {
      wordClass += " bg-white border-gray-200 text-gray-900";
    }
    wordClass += " cursor-pointer hover:scale-[1.03]";
    if (focused) {
      wordClass += " word-focused";
    }
  } else {
    wordClass += " cursor-default";
    if (isCorrect) {
      wordClass += " bg-emerald-50 text-emerald-800 border-emerald-300";
    } else {
      wordClass += " bg-red-50 text-red-800 border-red-300";
    }
  }

  return (
    <div
      className="relative inline-flex flex-col items-center gap-1.5 animate-slide-up"
      style={{ "--i": index } as React.CSSProperties}
    >
      <button
        onClick={() => !revealed && onFocus()}
        className={wordClass}
        disabled={revealed}
      >
        {revealed ? (
          <span className="animate-pop inline-block">{word}</span>
        ) : (
          word
        )}
      </button>

      {/* Selected tag label (pre-reveal) */}
      {selectedPos && !revealed && (
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded animate-fade-in ${POS_COLORS[selectedPos].bg} ${POS_COLORS[selectedPos].text}`}
        >
          {POS_LABELS[selectedPos]}
        </span>
      )}

      {/* Result after reveal */}
      {showResult && (
        <div className="flex flex-col items-center gap-0.5 animate-fade-in">
          {isCorrect ? (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {POS_LABELS[correctPos]}
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-xs line-through text-red-400">
                {selectedPos ? POS_LABELS[selectedPos] : "\u2014"}
              </span>
              <span className="text-xs text-gray-400">&rarr;</span>
              <span className="text-xs font-semibold text-emerald-600">
                {POS_LABELS[correctPos]}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { PartOfSpeech, TaggedWord } from "@/types";
import { POS_COLORS, POS_LABELS, ALL_POS } from "@/lib/grammar";
import WordTag from "./WordTag";

interface SentenceProps {
  words: TaggedWord[];
  selections: (PartOfSpeech | null)[];
  onSelectWord: (index: number, pos: PartOfSpeech) => void;
  revealed: boolean;
}

export default function Sentence({
  words,
  selections,
  onSelectWord,
  revealed,
}: SentenceProps) {
  const firstUntagged = selections.findIndex((s) => s === null);
  const [focusedIndex, setFocusedIndex] = useState<number>(
    firstUntagged >= 0 ? firstUntagged : 0
  );

  // Auto-advance focus when a word gets tagged
  useEffect(() => {
    if (revealed) return;
    const nextUntagged = selections.findIndex((s, i) => s === null && i > focusedIndex);
    if (nextUntagged >= 0) {
      setFocusedIndex(nextUntagged);
    } else {
      const anyUntagged = selections.findIndex((s) => s === null);
      if (anyUntagged >= 0) {
        setFocusedIndex(anyUntagged);
      }
    }
  }, [selections, revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard shortcuts
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (revealed) return;
      const num = parseInt(e.key);
      if (num >= 1 && num <= ALL_POS.length) {
        e.preventDefault();
        onSelectWord(focusedIndex, ALL_POS[num - 1]);
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(prev + 1, words.length - 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(prev - 1, 0));
      }
    },
    [focusedIndex, revealed, onSelectWord, words.length]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  function handlePosSelect(pos: PartOfSpeech) {
    onSelectWord(focusedIndex, pos);
  }

  return (
    <div>
      {/* Words area */}
      <div className="flex flex-wrap gap-3 justify-center p-6 pb-4 stagger-children">
        {words.map((tagged, i) => (
          <WordTag
            key={i}
            word={tagged.word}
            correctPos={tagged.pos}
            selectedPos={selections[i]}
            onFocus={() => setFocusedIndex(i)}
            revealed={revealed}
            focused={!revealed && focusedIndex === i}
            index={i}
          />
        ))}
      </div>

      {/* Focused word indicator */}
      {!revealed && (
        <div className="text-center px-4 pb-2">
          <p className="text-sm text-gray-500">
            Tagging: <span className="font-semibold text-gray-800">&quot;{words[focusedIndex]?.word}&quot;</span>
          </p>
        </div>
      )}

      {/* POS Palette Bar */}
      {!revealed && (
        <div className="bg-gray-50/95 backdrop-blur-sm border-t border-gray-200 px-4 py-4 rounded-b-2xl animate-fade-in">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-w-lg mx-auto">
            {ALL_POS.map((pos, i) => {
              const colors = POS_COLORS[pos];
              const isSelected = selections[focusedIndex] === pos;
              return (
                <button
                  key={pos}
                  onClick={() => handlePosSelect(pos)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-150 ${colors.bg} ${colors.text} ${colors.border} ${
                    isSelected
                      ? "ring-2 ring-offset-1 ring-current scale-105 shadow-md"
                      : "hover:scale-[1.04] hover:shadow-md active:scale-95"
                  }`}
                >
                  <span className="block">{POS_LABELS[pos]}</span>
                  <span className="block text-[10px] opacity-50 font-normal mt-0.5 hidden sm:block">
                    {i + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

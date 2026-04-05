"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  PartOfSpeech,
  Difficulty,
  Sentence as SentenceType,
  QuizAnswer,
} from "@/types";
import SentenceComponent from "@/components/Sentence";
import QuizResults from "@/components/QuizResults";
import LevelSelector from "@/components/LevelSelector";
import { loadProgress, recordQuizResult } from "@/lib/progress";
import { POS_LABELS, POS_COLORS } from "@/lib/grammar";
import { useCost, CostBadge } from "@/components/CostTracker";

type QuizState = "select" | "loading" | "playing" | "results";

interface WordExplanation {
  word: string;
  pos: PartOfSpeech;
  selectedPos: PartOfSpeech;
  text: string;
  loading: boolean;
}

/** Strip markdown formatting from AI responses */
function stripMarkdown(text: string): string {
  return text
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1")
    .replace(/^[-*]\s+/gm, "\u2022 ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export default function QuizPage() {
  const router = useRouter();
  const { addCost } = useCost();
  const [state, setState] = useState<QuizState>("select");
  const [sentences, setSentences] = useState<SentenceType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selections, setSelections] = useState<(PartOfSpeech | null)[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [allAnswers, setAllAnswers] = useState<QuizAnswer[]>([]);
  const [explanations, setExplanations] = useState<WordExplanation[]>([]);
  const [showExplanations, setShowExplanations] = useState(false);
  const [topic, setTopic] = useState<PartOfSpeech | "all">("all");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [topicAccuracy, setTopicAccuracy] = useState<Record<PartOfSpeech, number>>(
    {} as Record<PartOfSpeech, number>
  );

  useEffect(() => {
    const progress = loadProgress();
    const acc = {} as Record<PartOfSpeech, number>;
    for (const [pos, tp] of Object.entries(progress.topicProgress)) {
      acc[pos as PartOfSpeech] = tp.accuracy;
    }
    setTopicAccuracy(acc);
  }, []);

  const fetchSentences = useCallback(
    async (selectedTopic: PartOfSpeech | "all", selectedDifficulty: Difficulty) => {
      setState("loading");
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: selectedTopic, difficulty: selectedDifficulty, count: 3 }),
        });
        const data = await res.json();
        if (data._cost) addCost(data._cost);
        if (data.sentences && data.sentences.length > 0) {
          setSentences(data.sentences);
          setCurrentIndex(0);
          setSelections(new Array(data.sentences[0].words.length).fill(null));
          setRevealed(false);
          setAllAnswers([]);
          setExplanations([]);
          setShowExplanations(false);
          setState("playing");
        } else {
          alert("Failed to generate sentences. Please try again.");
          setState("select");
        }
      } catch {
        alert("Failed to connect to AI. Please check your API key.");
        setState("select");
      }
    },
    [addCost]
  );

  const currentSentence = sentences[currentIndex];

  function handleSelectWord(index: number, pos: PartOfSpeech) {
    const updated = [...selections];
    updated[index] = pos;
    setSelections(updated);
  }

  function handleSubmit() {
    if (!currentSentence) return;
    const answers: QuizAnswer[] = currentSentence.words.map((w, i) => ({
      wordIndex: i,
      word: w.word,
      selectedPos: selections[i],
      correctPos: w.pos,
    }));
    setAllAnswers((prev) => [...prev, ...answers]);
    setRevealed(true);
    setExplanations([]);
    setShowExplanations(false);
  }

  function handleNextSentence() {
    setShowExplanations(false);
    setExplanations([]);
    if (currentIndex < sentences.length - 1) {
      const next = currentIndex + 1;
      setCurrentIndex(next);
      setSelections(new Array(sentences[next].words.length).fill(null));
      setRevealed(false);
    } else {
      const totalAnswers = allAnswers;
      const score = totalAnswers.filter((a) => a.selectedPos === a.correctPos).length;
      recordQuizResult({
        answers: totalAnswers,
        score,
        total: totalAnswers.length,
        timestamp: Date.now(),
        topic,
        difficulty,
      });
      setState("results");
    }
  }

  // Get wrong words for the current sentence
  function getWrongWords() {
    if (!currentSentence) return [];
    return currentSentence.words
      .map((w, i) => ({ word: w.word, pos: w.pos, selectedPos: selections[i], index: i }))
      .filter((w) => w.selectedPos !== null && w.selectedPos !== w.pos);
  }

  async function handleExplainAll() {
    if (!currentSentence) return;
    const wrong = getWrongWords();
    if (wrong.length === 0) return;

    // Initialize all explanations as loading
    const initial: WordExplanation[] = wrong.map((w) => ({
      word: w.word,
      pos: w.pos,
      selectedPos: w.selectedPos as PartOfSpeech,
      text: "",
      loading: true,
    }));
    setExplanations(initial);
    setShowExplanations(true);

    // Fetch all explanations in parallel
    const promises = wrong.map(async (w, idx) => {
      try {
        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            word: w.word,
            sentence: currentSentence.text,
            correctPos: w.pos,
          }),
        });
        const data = await res.json();
        if (data._cost) addCost(data._cost);
        return { idx, text: stripMarkdown(data.explanation) };
      } catch {
        return { idx, text: "Could not load explanation." };
      }
    });

    // Update each explanation as it resolves
    for (const promise of promises) {
      promise.then(({ idx, text }) => {
        setExplanations((prev) =>
          prev.map((e, i) => (i === idx ? { ...e, text, loading: false } : e))
        );
      });
    }
  }

  const allTagged = selections.every((s) => s !== null);
  const score = allAnswers.filter((a) => a.selectedPos === a.correctPos).length;

  // Current sentence score (after reveal)
  const currentCorrect = revealed && currentSentence
    ? currentSentence.words.filter((w, i) => selections[i] === w.pos).length
    : 0;
  const currentTotal = currentSentence?.words.length ?? 0;
  const currentWrongCount = currentTotal - currentCorrect;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="text-lg font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Grammer
          </button>
          <div className="flex items-center gap-3">
            {state === "playing" && (
              <div className="flex items-center gap-2">
                {sentences.map((_, i) => (
                  <div
                    key={i}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      i === currentIndex
                        ? "w-8 bg-blue-600"
                        : i < currentIndex
                        ? "w-2.5 bg-blue-400"
                        : "w-2.5 bg-gray-300"
                    }`}
                  />
                ))}
              </div>
            )}
            <CostBadge />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">
        {state === "select" && (
          <LevelSelector
            onSelect={(t, d) => {
              setTopic(t);
              setDifficulty(d);
              fetchSentences(t, d);
            }}
            topicAccuracy={topicAccuracy}
          />
        )}

        {/* AI Loading screen */}
        {state === "loading" && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-24 animate-fade-in">
            <div className="relative w-40 h-40 mb-10">
              <div className="absolute inset-0 animate-orbit">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-blue-400" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-purple-400" />
              </div>
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-blue-200" />
              <div className="absolute inset-6 animate-orbit-reverse">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-400" />
              </div>
              <div className="absolute inset-6 rounded-full border-2 border-dashed border-purple-200" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg animate-float">
                  <span className="text-white text-2xl">AI</span>
                </div>
              </div>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2 animate-slide-up">
              Crafting your sentences
            </h3>
            <p className="text-gray-500 mb-4 animate-slide-up" style={{ "--delay": 100 } as React.CSSProperties}>
              AI is generating a personalized grammar challenge
            </p>
            <div className="typing-dots text-2xl text-blue-500 animate-slide-up" style={{ "--delay": 200 } as React.CSSProperties}>
              <span>.</span><span>.</span><span>.</span>
            </div>
            <div className="mt-8 px-6 py-3 bg-white rounded-xl border border-gray-100 shadow-sm max-w-sm text-center animate-fade-in" style={{ "--delay": 600 } as React.CSSProperties}>
              <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Did you know?</p>
              <p className="text-sm text-gray-600">
                {topic === "all"
                  ? "The average English sentence uses 5 different parts of speech."
                  : topic === PartOfSpeech.Noun
                  ? "About 60% of all English words can be used as nouns."
                  : topic === PartOfSpeech.Verb
                  ? "English has over 200 irregular verbs."
                  : topic === PartOfSpeech.Adjective
                  ? "In English, adjectives almost always come before the noun."
                  : topic === PartOfSpeech.Adverb
                  ? "Many adverbs end in -ly, but not all \u2014 'fast' and 'well' are adverbs too."
                  : topic === PartOfSpeech.Pronoun
                  ? "The word 'I' is always capitalized in English \u2014 the only pronoun with that rule."
                  : topic === PartOfSpeech.Article
                  ? "English only has three articles: 'a', 'an', and 'the'."
                  : topic === PartOfSpeech.Preposition
                  ? "There are about 150 prepositions in English."
                  : topic === PartOfSpeech.Conjunction
                  ? "The 7 coordinating conjunctions spell FANBOYS: for, and, nor, but, or, yet, so."
                  : "Interjections are the only part of speech that can form a complete sentence alone."
                }
              </p>
            </div>
          </div>
        )}

        {/* Playing state */}
        {state === "playing" && currentSentence && (
          <div key={currentIndex} className="animate-fade-in">
            <div className="text-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Tag each word with its part of speech
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Tap a word to focus it, then choose its part of speech below
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
              <SentenceComponent
                words={currentSentence.words}
                selections={selections}
                onSelectWord={handleSelectWord}
                revealed={revealed}
              />
            </div>

            {/* Post-reveal score bar + explain button */}
            {revealed && (
              <div className="mb-6 animate-slide-up">
                {/* Score summary */}
                <div className={`rounded-2xl p-5 ${
                  currentWrongCount === 0
                    ? "bg-emerald-50 border border-emerald-200"
                    : "bg-amber-50 border border-amber-200"
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {currentWrongCount === 0 ? "\u2728" : "\ud83d\udca1"}
                      </span>
                      <div>
                        <p className={`font-semibold ${
                          currentWrongCount === 0 ? "text-emerald-800" : "text-amber-800"
                        }`}>
                          {currentWrongCount === 0
                            ? "Perfect! All correct!"
                            : `${currentCorrect}/${currentTotal} correct \u2014 ${currentWrongCount} to review`}
                        </p>
                        {currentWrongCount > 0 && (
                          <p className="text-sm text-amber-600 mt-0.5">
                            Tap below to understand your mistakes
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Explain All Mistakes button */}
                  {currentWrongCount > 0 && (
                    <button
                      onClick={handleExplainAll}
                      className="mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border-2 border-amber-300 text-amber-800 font-semibold hover:bg-amber-100 hover:border-amber-400 transition-all hover:shadow-sm active:scale-[0.98]"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      Explain All {currentWrongCount} Mistake{currentWrongCount !== 1 ? "s" : ""}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex justify-center gap-3">
              {!revealed ? (
                <button
                  onClick={handleSubmit}
                  disabled={!allTagged}
                  className={`px-8 py-3 rounded-full font-medium transition-all duration-200 ${
                    allTagged
                      ? "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg hover:scale-[1.02]"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Check Answers
                </button>
              ) : (
                <button
                  onClick={handleNextSentence}
                  className="px-8 py-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg hover:scale-[1.02] font-medium transition-all duration-200 animate-fade-in"
                >
                  {currentIndex < sentences.length - 1 ? "Next Sentence" : "See Results"}
                </button>
              )}
            </div>
          </div>
        )}

        {state === "results" && (
          <QuizResults
            answers={allAnswers}
            score={score}
            total={allAnswers.length}
            onNext={() => fetchSentences(topic, difficulty)}
            onHome={() => router.push("/")}
          />
        )}
      </main>

      {/* Explanations overlay (multi-word) */}
      {showExplanations && explanations.length > 0 && currentSentence && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-backdrop"
          onClick={() => setShowExplanations(false)}
        >
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

          <div
            className="relative w-full sm:max-w-lg mx-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl animate-slide-up-drawer max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle bar (mobile) */}
            <div className="flex justify-center pt-3 sm:hidden shrink-0">
              <div className="w-10 h-1 rounded-full bg-gray-300" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-gray-100 shrink-0">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Understanding Your Mistakes</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {explanations.length} word{explanations.length !== 1 ? "s" : ""} to review
                </p>
              </div>
              <button
                onClick={() => setShowExplanations(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Sentence context */}
            <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 shrink-0">
              <p className="text-sm text-gray-500">
                &ldquo;<span className="text-gray-700">{currentSentence.text}</span>&rdquo;
              </p>
            </div>

            {/* Scrollable explanation cards */}
            <div className="overflow-y-auto px-6 py-4 space-y-4 flex-1">
              {explanations.map((exp, i) => {
                const correctColors = POS_COLORS[exp.pos];
                const wrongColors = POS_COLORS[exp.selectedPos];
                return (
                  <div
                    key={i}
                    className="rounded-xl border border-gray-200 overflow-hidden animate-slide-up"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    {/* Word header */}
                    <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100">
                      <span className="font-bold text-gray-900 text-base">
                        &quot;{exp.word}&quot;
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${wrongColors.bg} ${wrongColors.text} line-through opacity-60`}>
                          {POS_LABELS[exp.selectedPos]}
                        </span>
                        <span className="text-gray-400 text-xs">&rarr;</span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${correctColors.bg} ${correctColors.text}`}>
                          {POS_LABELS[exp.pos]}
                        </span>
                      </div>
                    </div>

                    {/* Explanation body */}
                    <div className="px-4 py-3">
                      {exp.loading ? (
                        <div className="space-y-2">
                          <div className="animate-shimmer h-3.5 w-full rounded" />
                          <div className="animate-shimmer h-3.5 w-4/5 rounded" />
                          <div className="animate-shimmer h-3.5 w-3/5 rounded" />
                        </div>
                      ) : (
                        <div className="text-sm text-gray-700 leading-relaxed space-y-2">
                          {exp.text.split("\n\n").map((p, j) => (
                            <p key={j}>{p}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 shrink-0">
              <button
                onClick={() => setShowExplanations(false)}
                className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors text-sm"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

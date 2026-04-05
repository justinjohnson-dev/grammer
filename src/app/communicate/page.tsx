"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Scenario,
  ChatMessage,
  TechniqueDetection,
  DimensionScore,
  FrameworkDefinition,
  ComponentEvaluation,
  SpeechAnalysisResult,
} from "@/types";
import { FRAMEWORKS } from "@/lib/comm-frameworks";
import {
  recordScenarioResult,
  recordDrillResult,
  recordSpeechResult,
} from "@/lib/comm-progress";
import { useCost } from "@/components/CostTracker";
import { CostBadge } from "@/components/CostTracker";
import ModeSelector from "@/components/communicate/ModeSelector";
import ScenarioSelector from "@/components/communicate/ScenarioSelector";
import ChatInterface from "@/components/communicate/ChatInterface";
import DebriefCard from "@/components/communicate/DebriefCard";
import FrameworkSelector from "@/components/communicate/FrameworkSelector";
import FrameworkDrill from "@/components/communicate/FrameworkDrill";
import SpeechEditor from "@/components/communicate/SpeechEditor";
import SpeechAnalysis from "@/components/communicate/SpeechAnalysis";
import LearnLibrary from "@/components/communicate/LearnLibrary";

type ViewState =
  | "mode-select"
  | "scenario-select"
  | "chatting"
  | "debriefing"
  | "results"
  | "framework-select"
  | "drilling"
  | "speech-editor"
  | "speech-results"
  | "learn";

export default function CommunicatePage() {
  const router = useRouter();
  const { addCost } = useCost();

  // View state
  const [view, setView] = useState<ViewState>("mode-select");

  // Scenario simulator state
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [detections, setDetections] = useState<TechniqueDetection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debriefData, setDebriefData] = useState<{
    dimensionScores: DimensionScore[];
    overallScore: number;
    techniqueDetections: TechniqueDetection[];
    suggestions: string[];
  } | null>(null);

  // Framework drill state
  const [selectedFramework, setSelectedFramework] = useState<FrameworkDefinition | null>(null);

  // Speech state
  const [speechResult, setSpeechResult] = useState<SpeechAnalysisResult | null>(null);

  const exchangeCount = messages.filter(m => m.role === "user").length;

  // === Mode selection ===
  const handleModeSelect = (mode: "scenario" | "drill" | "speech" | "learn") => {
    if (mode === "scenario") setView("scenario-select");
    else if (mode === "drill") setView("framework-select");
    else if (mode === "learn") setView("learn");
    else setView("speech-editor");
  };

  // Bridge from Learn -> Practice a specific framework
  const handlePracticeFromLearn = (frameworkId: string) => {
    const fw = FRAMEWORKS.find(f => f.id === frameworkId);
    if (fw) {
      setSelectedFramework(fw);
      setView("drilling");
    }
  };

  // === Scenario simulator ===
  const handleScenarioSelect = (s: Scenario) => {
    setScenario(s);
    setMessages([{ role: "assistant", content: s.openingLine, timestamp: Date.now() }]);
    setDetections([]);
    setDebriefData(null);
    setView("chatting");
  };

  const handleSendMessage = useCallback(async (content: string) => {
    if (!scenario || isLoading) return;

    const userMessage: ChatMessage = { role: "user", content, timestamp: Date.now() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    // Technique analysis moved to debrief only — no distractions during the conversation

    // Get conversation response
    try {
      const apiMessages = updatedMessages.map(m => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          messages: apiMessages,
          action: "respond",
        }),
      });
      const data = await res.json();
      if (data._cost) addCost(data._cost);

      if (data.message) {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: data.message,
          timestamp: Date.now(),
        }]);
      }
    } catch (err) {
      console.error("Simulate error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [scenario, messages, isLoading, addCost]);

  const handleEndConversation = useCallback(async () => {
    if (!scenario || view === "debriefing") return;
    setView("debriefing");
    setIsLoading(true);

    try {
      const apiMessages = messages.map(m => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          messages: apiMessages,
          action: "debrief",
        }),
      });
      const data = await res.json();
      if (data._cost) addCost(data._cost);

      const debrief = {
        dimensionScores: data.dimensionScores || [],
        overallScore: data.overallScore || 0,
        techniqueDetections: [
          ...detections,
          ...(data.techniqueDetections || []),
        ],
        suggestions: data.suggestions || [],
      };
      setDebriefData(debrief);

      // Record to progress
      recordScenarioResult({
        id: `scenario-${Date.now()}`,
        scenarioId: scenario.id,
        messages,
        techniqueDetections: debrief.techniqueDetections,
        dimensionScores: debrief.dimensionScores,
        overallScore: debrief.overallScore,
        suggestions: debrief.suggestions,
        timestamp: Date.now(),
      });

      setView("results");
    } catch (err) {
      console.error("Debrief error:", err);
      setView("chatting");
    } finally {
      setIsLoading(false);
    }
  }, [scenario, messages, detections, view, addCost]);

  // === Framework drills ===
  const handleFrameworkSelect = (fw: FrameworkDefinition) => {
    setSelectedFramework(fw);
    setView("drilling");
  };

  const handleDrillComplete = (result: { componentEvaluations: ComponentEvaluation[]; overallScore: number }) => {
    if (!selectedFramework) return;
    recordDrillResult({
      id: `drill-${Date.now()}`,
      frameworkId: selectedFramework.id,
      prompt: selectedFramework.exampleScenario,
      userResponse: "",
      componentEvaluations: result.componentEvaluations,
      overallScore: result.overallScore,
      timestamp: Date.now(),
    });
  };

  // === Speech lab ===
  const handleSpeechAnalysis = (data: Record<string, unknown>) => {
    const result: SpeechAnalysisResult = {
      id: `speech-${Date.now()}`,
      userText: "",
      structureAnalysis: data.structureAnalysis as SpeechAnalysisResult["structureAnalysis"],
      openingAnalysis: data.openingAnalysis as SpeechAnalysisResult["openingAnalysis"],
      closingAnalysis: data.closingAnalysis as SpeechAnalysisResult["closingAnalysis"],
      storytellingAnalysis: data.storytellingAnalysis as SpeechAnalysisResult["storytellingAnalysis"],
      techniqueDensity: (data.techniqueDensity as SpeechAnalysisResult["techniqueDensity"]) || [],
      overallScore: (data.overallScore as number) || 0,
      suggestions: (data.suggestions as string[]) || [],
      timestamp: Date.now(),
    };
    setSpeechResult(result);
    recordSpeechResult(result);
    setView("speech-results");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-start justify-between">
          <div>
            <button
              onClick={() => router.push("/")}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors mb-1 block cursor-pointer"
            >
              &larr; Home
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Communication Dojo</h1>
            <p className="text-gray-500 mt-1 text-sm">Practice, drill, and master the art of communication</p>
          </div>
          <CostBadge />
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Mode Select */}
        {view === "mode-select" && (
          <ModeSelector onSelect={handleModeSelect} />
        )}

        {/* Scenario Select */}
        {view === "scenario-select" && (
          <ScenarioSelector
            onSelect={handleScenarioSelect}
            onBack={() => setView("mode-select")}
          />
        )}

        {/* Chatting */}
        {view === "chatting" && scenario && (
          <ChatInterface
            scenario={scenario}
            messages={messages}
            onSendMessage={handleSendMessage}
            onEndConversation={handleEndConversation}
            isLoading={isLoading}
            exchangeCount={exchangeCount}
            maxExchanges={scenario.maxExchanges}
          />
        )}

        {/* Debriefing (loading) */}
        {view === "debriefing" && (
          <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
            <div className="animate-shimmer w-16 h-16 rounded-full mb-4" />
            <p className="text-gray-500 font-medium">Analyzing your conversation...</p>
            <p className="text-gray-400 text-sm mt-1">Our AI coach is reviewing every exchange</p>
          </div>
        )}

        {/* Results */}
        {view === "results" && debriefData && (
          <DebriefCard
            dimensionScores={debriefData.dimensionScores}
            overallScore={debriefData.overallScore}
            techniqueDetections={debriefData.techniqueDetections}
            suggestions={debriefData.suggestions}
            onTryAgain={() => {
              setScenario(null);
              setMessages([]);
              setDetections([]);
              setDebriefData(null);
              setView("scenario-select");
            }}
            onHome={() => router.push("/")}
          />
        )}

        {/* Framework Select */}
        {view === "framework-select" && (
          <FrameworkSelector
            onSelect={handleFrameworkSelect}
            onBack={() => setView("mode-select")}
          />
        )}

        {/* Drilling */}
        {view === "drilling" && selectedFramework && (
          <FrameworkDrill
            framework={selectedFramework}
            onComplete={handleDrillComplete}
            onBack={() => {
              setSelectedFramework(null);
              setView("framework-select");
            }}
          />
        )}

        {/* Speech Editor */}
        {view === "speech-editor" && (
          <SpeechEditor
            onAnalysisComplete={handleSpeechAnalysis}
            onBack={() => setView("mode-select")}
          />
        )}

        {/* Speech Results */}
        {view === "speech-results" && speechResult && (
          <SpeechAnalysis
            result={speechResult}
            onTryAgain={() => {
              setSpeechResult(null);
              setView("speech-editor");
            }}
            onBack={() => router.push("/")}
          />
        )}

        {/* Learn Library */}
        {view === "learn" && (
          <LearnLibrary
            onBack={() => setView("mode-select")}
            onPracticeFramework={handlePracticeFromLearn}
          />
        )}
      </main>
    </div>
  );
}

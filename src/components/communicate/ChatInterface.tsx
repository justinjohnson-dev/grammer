"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ChatMessage, Scenario } from "@/types";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";

interface ChatInterfaceProps {
  scenario: Scenario;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  onEndConversation: () => void;
  isLoading: boolean;
  exchangeCount: number;
  maxExchanges: number;
}

export default function ChatInterface({
  scenario,
  messages,
  onSendMessage,
  onEndConversation,
  isLoading,
  exchangeCount,
  maxExchanges,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [interimText, setInterimText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastSpokenIndexRef = useRef(-1);

  // Voice input — 3 second silence timeout so pauses don't cut you off
  const handleVoiceResult = useCallback((transcript: string) => {
    onSendMessage(transcript);
    setInterimText("");
  }, [onSendMessage]);

  const handleInterimResult = useCallback((transcript: string) => {
    setInterimText(transcript);
  }, []);

  const {
    isListening,
    isSupported: micSupported,
    error: voiceError,
    startListening,
    stopListening,
  } = useSpeechRecognition({
    onResult: handleVoiceResult,
    onInterimResult: handleInterimResult,
    continuous: true,
    silenceTimeout: 3000,
  });

  // Text-to-speech for AI responses
  const { speak, stop: stopSpeaking, isSpeaking, isSupported: ttsSupported } = useTextToSpeech({
    rate: 1.0,
    pitch: 1.0,
    onEnd: () => {
      // Auto-start listening after AI finishes speaking in voice mode
      if (voiceMode && exchangeCount < maxExchanges && !isLoading) {
        setTimeout(() => startListening(), 300);
      }
    },
  });

  // Speak new AI messages aloud in voice mode
  useEffect(() => {
    if (!voiceMode || !ttsSupported) return;
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === "assistant" && messages.length - 1 > lastSpokenIndexRef.current) {
      lastSpokenIndexRef.current = messages.length - 1;
      speak(lastMessage.content);
    }
  }, [messages, voiceMode, ttsSupported, speak]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isLoading && !voiceMode) inputRef.current?.focus();
  }, [isLoading, voiceMode]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleVoiceMode = () => {
    if (voiceMode) {
      stopListening();
      stopSpeaking();
      setVoiceMode(false);
      setInterimText("");
    } else {
      setVoiceMode(true);
      // Speak the last AI message if there is one, then start listening
      const lastAssistant = [...messages].reverse().find(m => m.role === "assistant");
      if (lastAssistant && ttsSupported) {
        lastSpokenIndexRef.current = messages.length - 1;
        speak(lastAssistant.content);
        // Listening starts after speech ends via onEnd callback
      } else {
        startListening();
      }
    }
  };

  const isConversationDone = exchangeCount >= maxExchanges;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
        <div>
          <div className="font-semibold text-gray-900">{scenario.personaName}</div>
          <div className="text-xs text-gray-500">{scenario.personaRole}</div>
        </div>
        <div className="flex items-center gap-3">
          {/* Voice mode toggle */}
          {micSupported ? (
            <button
              onClick={toggleVoiceMode}
              disabled={isConversationDone}
              className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                voiceMode
                  ? "bg-red-100 text-red-700 hover:bg-red-200"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              title={voiceMode ? "Switch to typing" : "Switch to voice conversation"}
            >
              {voiceMode ? (
                <>
                  <MicIcon className="w-3.5 h-3.5" />
                  Voice On
                </>
              ) : (
                <>
                  <MicOffIcon className="w-3.5 h-3.5" />
                  Voice
                </>
              )}
            </button>
          ) : (
            <span className="text-xs text-gray-400" title="Voice requires Chrome or Edge">
              <MicOffIcon className="w-3.5 h-3.5 inline" /> No voice
            </span>
          )}
          <span className="text-xs text-gray-400">
            {exchangeCount}/{maxExchanges}
          </span>
          <button
            onClick={onEndConversation}
            className="text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
          >
            End & Debrief
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-4 min-h-[300px] max-h-[400px]">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
          >
            <div
              className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-md"
                  : "bg-gray-100 text-gray-800 rounded-bl-md"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="text-xs font-medium text-gray-500 mb-1">
                  {scenario.personaName}
                  {voiceMode && isSpeaking && i === messages.length - 1 && (
                    <span className="ml-2 text-indigo-500">speaking...</span>
                  )}
                </div>
              )}
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-fade-in">
            <div className="bg-gray-100 text-gray-500 px-4 py-2.5 rounded-2xl rounded-bl-md text-sm">
              <div className="typing-dots flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice error */}
      {voiceError && (
        <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 animate-fade-in">
          {voiceError}
        </div>
      )}

      {/* Input */}
      {isConversationDone ? (
        <div className="text-center py-4 animate-fade-in">
          <p className="text-sm text-gray-500 mb-3">Conversation complete! Ready for your debrief?</p>
          <button
            onClick={onEndConversation}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium cursor-pointer"
          >
            Get Debrief
          </button>
        </div>
      ) : voiceMode ? (
        /* Voice input mode */
        <div className="text-center py-4 space-y-3 animate-fade-in">
          {isSpeaking ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              <span className="text-sm text-indigo-600">{scenario.personaName} is speaking...</span>
            </div>
          ) : isListening ? (
            <>
              <div className="flex items-center justify-center gap-2">
                <div className="voice-pulse w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-sm text-red-600 font-medium">Listening...</span>
              </div>
              {interimText && (
                <p className="text-sm text-gray-500 italic max-w-md mx-auto">&ldquo;{interimText}&rdquo;</p>
              )}
              <p className="text-xs text-gray-400">Pauses are OK — sends after 3 seconds of silence</p>
              <button
                onClick={stopListening}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer underline"
              >
                Send now
              </button>
            </>
          ) : isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="typing-dots flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
              </div>
              <span className="text-sm text-gray-400">Thinking...</span>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500">Your turn — tap and speak</p>
              <button
                onClick={startListening}
                className="w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-all mx-auto cursor-pointer shadow-lg hover:scale-105 active:scale-95"
              >
                <MicIcon className="w-7 h-7" />
              </button>
            </>
          )}
        </div>
      ) : (
        /* Text input mode */
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your response..."
            disabled={isLoading}
            rows={2}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm disabled:opacity-50 text-gray-900 placeholder:text-gray-400"
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end cursor-pointer"
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
}

function MicIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

function MicOffIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
      <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2c0 .98-.2 1.92-.58 2.77" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  );
}

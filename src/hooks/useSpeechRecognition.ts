"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseSpeechRecognitionOptions {
  onResult?: (transcript: string) => void;
  onInterimResult?: (transcript: string) => void;
  continuous?: boolean;
  language?: string;
  /** How long to wait after last speech before finalizing (ms). Default 3000. */
  silenceTimeout?: number;
}

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  error: string | null;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getSpeechRecognitionClass(): any {
  if (typeof window === "undefined") return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function useSpeechRecognition({
  onResult,
  onInterimResult,
  continuous = true,
  language = "en-US",
  silenceTimeout = 3000,
}: UseSpeechRecognitionOptions = {}): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accumulatedTextRef = useRef("");

  // Use refs for callbacks so we don't recreate recognition on every render
  const onResultRef = useRef(onResult);
  const onInterimRef = useRef(onInterimResult);
  onResultRef.current = onResult;
  onInterimRef.current = onInterimResult;

  useEffect(() => {
    setIsSupported(!!getSpeechRecognitionClass());
  }, []);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    clearSilenceTimer();
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
    // If we have accumulated text, send it
    if (accumulatedTextRef.current.trim()) {
      onResultRef.current?.(accumulatedTextRef.current.trim());
    }
    accumulatedTextRef.current = "";
    setIsListening(false);
  }, [clearSilenceTimer]);

  const startListening = useCallback(() => {
    const SpeechRecognitionClass = getSpeechRecognitionClass();
    if (!SpeechRecognitionClass) {
      setError("Speech recognition not supported in this browser");
      return;
    }

    // Stop any existing instance first
    clearSilenceTimer();
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }

    setError(null);
    accumulatedTextRef.current = "";

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript("");
        setError(null);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        let fullTranscript = "";
        let hasInterim = false;

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            fullTranscript += result[0].transcript;
          } else {
            fullTranscript += result[0].transcript;
            hasInterim = true;
          }
        }

        accumulatedTextRef.current = fullTranscript;
        setTranscript(fullTranscript);

        if (hasInterim) {
          onInterimRef.current?.(fullTranscript);
        }

        // Reset silence timer — user is still talking
        clearSilenceTimer();
        silenceTimerRef.current = setTimeout(() => {
          // User stopped talking for silenceTimeout ms — finalize
          if (accumulatedTextRef.current.trim()) {
            onResultRef.current?.(accumulatedTextRef.current.trim());
            accumulatedTextRef.current = "";
          }
          // Stop recognition after sending
          if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch { /* ignore */ }
            recognitionRef.current = null;
          }
          setIsListening(false);
        }, silenceTimeout);
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (event: any) => {
        const errorMsg = event.error || "Unknown error";
        console.error("Speech recognition error:", errorMsg);

        if (errorMsg === "not-allowed") {
          setError("Microphone access denied. Check your browser permissions.");
        } else if (errorMsg === "no-speech") {
          // Not a real error — just no speech detected, restart if we're in continuous mode
          setError(null);
          return;
        } else if (errorMsg === "network") {
          setError("Network error. Speech recognition requires internet.");
        } else if (errorMsg === "aborted") {
          // Intentional abort, not an error
          return;
        } else {
          setError(`Speech error: ${errorMsg}`);
        }

        clearSilenceTimer();
        recognitionRef.current = null;
        setIsListening(false);
      };

      recognition.onend = () => {
        // In continuous mode, recognition can end unexpectedly — don't auto-send
        // The silence timer handles finalization
        if (recognitionRef.current) {
          recognitionRef.current = null;
        }
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to start";
      console.error("Failed to start speech recognition:", msg);
      setError(msg);
      setIsListening(false);
    }
  }, [continuous, language, silenceTimeout, clearSilenceTimer]);

  const toggleListening = useCallback(() => {
    if (isListening || recognitionRef.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearSilenceTimer();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch { /* ignore */ }
        recognitionRef.current = null;
      }
    };
  }, [clearSilenceTimer]);

  return {
    isListening,
    isSupported,
    transcript,
    error,
    startListening,
    stopListening,
    toggleListening,
  };
}

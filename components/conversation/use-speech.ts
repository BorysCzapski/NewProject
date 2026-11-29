"use client";

// ============================================================================
// components/conversation/use-speech.ts
// Mówienie odpowiedzi AI głosem systemowym (Web Speech API): osobny głos dla
// języka nauczanego i dla polskiego. Jeśli urządzenie nie ma głosu danego języka,
// ta część odpowiedzi jest tylko tekstem — nie czytamy polskiego angielskim głosem.
//
// iOS Safari pozwala zacząć mówić dopiero po geście użytkownika, a odpowiedź AI
// przychodzi po żądaniu sieciowym — dlatego `unlock()` wołamy z kliknięcia
// (pusta wypowiedź "odblokowuje" syntezator dla kolejnych).
// ============================================================================
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pickVoice, speechLang, splitForSpeech, type ReplySegment } from "@/lib/conversation/core";

type Target = "en" | "es" | "ru";

const noopSubscribe = () => () => {};
const speechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function useSpeech(target: Target) {
  // useSyncExternalStore: serwer i pierwszy render klienta zgodnie widzą "false", potem prawda.
  const supported = useSyncExternalStore(noopSubscribe, speechSupported, () => false);
  const [speaking, setSpeaking] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const runRef = useRef(0);

  useEffect(() => {
    if (!speechSupported()) return;
    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);

  const cancel = useCallback(() => {
    runRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const unlock = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance("");
    utterance.volume = 0;
    window.speechSynthesis.speak(utterance);
  }, []);

  const speak = useCallback(
    (segments: ReplySegment[]): Promise<void> => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return Promise.resolve();
      window.speechSynthesis.cancel();
      const run = ++runRef.current;
      const lacking = new Set<string>();
      const queue = splitForSpeech(segments)
        .map((u) => {
          const lang = speechLang(u.lang, target);
          const voice = pickVoice(voicesRef.current, lang);
          if (!voice) lacking.add(lang);
          return voice ? { text: u.text, lang, voice } : null;
        })
        .filter((u): u is { text: string; lang: string; voice: SpeechSynthesisVoice } => u !== null);
      setMissing([...lacking]);
      if (queue.length === 0) {
        setSpeaking(false);
        return Promise.resolve();
      }

      setSpeaking(true);
      return new Promise<void>((resolve) => {
        const next = (i: number) => {
          if (run !== runRef.current) return resolve(); // przerwane nowym mówieniem / anulowaniem
          if (i >= queue.length) {
            setSpeaking(false);
            return resolve();
          }
          const item = queue[i];
          const utterance = new SpeechSynthesisUtterance(item.text);
          utterance.voice = item.voice;
          utterance.lang = item.lang;
          utterance.rate = 0.95;
          utterance.onend = () => next(i + 1);
          utterance.onerror = () => next(i + 1);
          window.speechSynthesis.speak(utterance);
        };
        next(0);
      });
    },
    [target]
  );

  return { supported, speaking, missing, speak, cancel, unlock };
}

"use client";

// ============================================================================
// components/conversation/conversation-client.tsx
// Rozmowa głosowa z AI: wybór scenariusza -> rozmowa (mikrofon, odpowiedź czytana
// głosem + tekst, poprawki pod wypowiedzią ucznia) -> podsumowanie z poprawkami.
// Tura po turze, nie na żywo: nagrywasz, wysyłasz, AI odpowiada. Zawsze jest tryb
// pisania — mikrofon bywa niedostępny (zgoda, przeglądarka, hałas).
// ============================================================================
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Check,
  Keyboard,
  Loader2,
  Mic,
  RotateCw,
  Send,
  Square,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useRecorder } from "@/components/conversation/use-recorder";
import { useSpeech } from "@/components/conversation/use-speech";
import { sendTurn, type TurnRequest } from "@/lib/conversation/client";
import { finishConversation } from "@/lib/conversation/actions";
import {
  FOCUS_OPTIONS,
  MAX_RECORD_MS,
  MAX_TEXT_CHARS,
  replyToText,
  type ChatTurn,
  type ConversationFocus,
  type Correction,
  type ReplySegment,
} from "@/lib/conversation/core";

export interface LessonInfo {
  stageId: string;
  title: string;
  grammar: string | null;
  href: string;
}

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
  segments?: ReplySegment[];
  corrections?: Correction[];
  /** Wypowiedź ucznia czeka na rozpoznanie mowy. */
  pending?: boolean;
}

type Phase = "setup" | "live" | "summary";
type RunTurn = (request: Omit<TurnRequest, "history" | "focus" | "stageId">, pendingId?: number) => Promise<void>;
type Target = "en" | "es" | "ru";

const FALLBACK_ERROR = "Coś poszło nie tak. Spróbuj ponownie.";

const VOICE_NAMES: Record<string, string> = {
  "pl-PL": "polskiego",
  "en-US": "angielskiego",
  "es-ES": "hiszpańskiego",
  "ru-RU": "rosyjskiego",
};

function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export function ConversationClient({ target, lesson }: { target: Target; lesson: LessonInfo | null }) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [focus, setFocus] = useState<ConversationFocus>(lesson ? "lesson" : "free");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [voiceOn, setVoiceOn] = useState(true);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [retry, setRetry] = useState<(() => void) | null>(null);

  const speech = useSpeech(target);
  const { speak } = speech;
  const stageId = lesson?.stageId ?? null;
  const messagesRef = useRef<Message[]>([]);
  const idRef = useRef(1);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const voiceOnRef = useRef(voiceOn);
  // runTurn ponawia samo siebie (przycisk "Spróbuj ponownie") — przez ref, bo odwołanie do
  // funkcji we własnym ciele nie przechodzi reguł Reacta o kolejności deklaracji.
  const runTurnRef = useRef<RunTurn | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    voiceOnRef.current = voiceOn;
  }, [voiceOn]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const buildHistory = useCallback((): ChatTurn[] => {
    return messagesRef.current
      .filter((m) => !m.pending && m.text)
      .map((m) => ({ role: m.role, text: m.text }));
  }, []);

  const runTurn = useCallback(
    async (request: Omit<TurnRequest, "history" | "focus" | "stageId">, pendingId?: number): Promise<void> => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setSending(true);
      setError(null);
      setHint(null);
      setRetry(null);

      // Historia bez wypowiedzi, którą właśnie wysyłamy (ta idzie osobno).
      const history = buildHistory();
      try {
        const result = await sendTurn(
          { ...request, history, focus, stageId },
          controller.signal
        );

        if (!result.ok) {
          if (result.code === "silence") {
            if (pendingId) setMessages((prev) => prev.filter((m) => m.id !== pendingId));
            setHint(result.error);
            return;
          }
          if (result.transcript && pendingId) {
            // Mowa rozpoznana, odpowiedź AI nie: zostawiamy tekst i ponawiamy samym tekstem.
            const transcript = result.transcript;
            setMessages((prev) =>
              prev.map((m) => (m.id === pendingId ? { ...m, text: transcript, pending: false } : m))
            );
            setError(result.error || FALLBACK_ERROR);
            setRetry(() => () => void runTurnRef.current?.({ text: transcript }, pendingId));
            return;
          }
          if (pendingId) setMessages((prev) => prev.filter((m) => m.id !== pendingId));
          setError(result.error || FALLBACK_ERROR);
          if (result.retryable) setRetry(() => () => void runTurnRef.current?.(request, undefined));
          return;
        }

        const { transcript, reply } = result.data;
        const aiMessage: Message = {
          id: idRef.current++,
          role: "ai",
          text: replyToText(reply),
          segments: reply.segments,
        };
        setMessages((prev) => {
          const updated = prev.map((m) =>
            m.id === pendingId
              ? { ...m, text: transcript ?? m.text, pending: false, corrections: reply.corrections }
              : m
          );
          return [...updated, aiMessage];
        });
        if (voiceOnRef.current) void speak(reply.segments);
      } catch {
        // Przerwane (nowa tura / opuszczenie ekranu) — nic nie pokazujemy.
      } finally {
        if (abortRef.current === controller) setSending(false);
      }
    },
    [buildHistory, focus, stageId, speak]
  );

  useEffect(() => {
    runTurnRef.current = runTurn;
  }, [runTurn]);

  function submitAudio(blob: Blob) {
    const id = idRef.current++;
    setMessages((prev) => [...prev, { id, role: "user", text: "", pending: true }]);
    void runTurn({ audio: blob }, id);
  }

  function submitText() {
    const text = draft.trim().slice(0, MAX_TEXT_CHARS);
    if (!text || sending) return;
    speech.cancel();
    speech.unlock();
    const id = idRef.current++;
    setMessages((prev) => [...prev, { id, role: "user", text }]);
    setDraft("");
    void runTurn({ text }, id);
  }

  const recorder = useRecorder(submitAudio);

  async function toggleMic() {
    if (sending) return;
    if (recorder.recording) {
      const blob = await recorder.stop();
      if (blob) submitAudio(blob);
      return;
    }
    speech.cancel();
    speech.unlock();
    setHint(null);
    await recorder.start();
  }

  function begin() {
    speech.unlock();
    setMessages([]);
    messagesRef.current = [];
    setPhase("live");
    void runTurn({ start: true });
  }

  async function end() {
    abortRef.current?.abort();
    speech.cancel();
    recorder.cancel();
    setSending(false);
    setPhase("summary");
    if (messagesRef.current.some((m) => m.role === "user" && !m.pending)) {
      try {
        await finishConversation();
      } catch {
        // Zapis aktywności nie jest ważniejszy niż koniec rozmowy.
      }
    }
  }

  function reset() {
    setMessages([]);
    messagesRef.current = [];
    setError(null);
    setHint(null);
    setRetry(null);
    setTyping(false);
    setPhase("setup");
  }

  // --- widoki ---------------------------------------------------------------

  if (phase === "setup") {
    const options = FOCUS_OPTIONS.filter((o) => o.id !== "lesson" || lesson);
    return (
      <div className="mx-auto flex max-w-lg flex-col gap-3 px-5 py-5">
        <Card className="text-sm leading-relaxed text-foreground-muted">
          Rozmawiasz z AI głosem: dotknij mikrofonu, powiedz zdanie i dotknij ponownie. AI odpowiada po
          angielsku, a po polsku wyjaśnia i poprawia Twoje błędy. Możesz mówić też po polsku, gdy nie znasz
          słowa. <span className="font-medium text-foreground">Ocenia tekst, nie wymowę</span> — jej nie słyszy.
        </Card>
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Scenariusz rozmowy">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={focus === option.id}
              onClick={() => setFocus(option.id)}
              className="press text-left"
            >
              <Card
                className={cn(
                  "flex items-center justify-between gap-3",
                  focus === option.id && "border-primary ring-2 ring-primary/40"
                )}
              >
                <div>
                  <CardTitle>{option.label}</CardTitle>
                  <CardDescription className="mt-0.5">
                    {option.id === "lesson" && lesson ? `Etap: ${lesson.title}` : option.description}
                  </CardDescription>
                </div>
                {focus === option.id && <Check className="h-5 w-5 shrink-0 text-primary" aria-hidden />}
              </Card>
            </button>
          ))}
        </div>
        <Button size="lg" className="mt-1 w-full" onClick={begin}>
          <Mic className="h-5 w-5" />
          Zacznij rozmowę
        </Button>
        {!speech.supported && (
          <p className="text-xs text-foreground-muted">
            Ta przeglądarka nie czyta tekstu na głos — odpowiedzi AI będą tylko napisane.
          </p>
        )}
      </div>
    );
  }

  if (phase === "summary") {
    const turns = messages.filter((m) => m.role === "user" && !m.pending).length;
    const corrections = messages.flatMap((m) => m.corrections ?? []);
    return (
      <div className="mx-auto flex max-w-lg flex-col gap-4 px-5 py-5">
        <Card className="flex flex-col gap-1 text-center">
          <CardTitle>Rozmowa zakończona</CardTitle>
          <CardDescription>
            {turns === 0 ? "Tym razem bez wypowiedzi." : `Powiedziałeś/aś ${turns} razy — dobra robota!`}
          </CardDescription>
        </Card>
        {corrections.length > 0 && (
          <Card>
            <CardTitle>Do powtórki</CardTitle>
            <ul className="mt-2 flex flex-col gap-2 text-sm">
              {corrections.map((c, i) => (
                <li key={i}>
                  <span className="font-medium text-danger">{c.wrong}</span>
                  {" → "}
                  <span className="font-medium text-accent">{c.correct}</span>
                  {c.note && <span className="text-foreground-muted"> — {c.note}</span>}
                </li>
              ))}
            </ul>
          </Card>
        )}
        <Button size="lg" onClick={reset}>
          <RotateCw className="h-5 w-5" />
          Nowa rozmowa
        </Button>
        <Link href="/jezyki/nauka" className="w-full">
          <Button variant="outline" className="w-full">
            Wróć do Nauki
          </Button>
        </Link>
      </div>
    );
  }

  const micDisabled = sending;
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-3 px-5 py-4">
      <div className="flex items-center justify-between gap-2">
        {lesson && focus === "lesson" ? (
          <Link
            href={lesson.href}
            className="flex min-w-0 items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">Lekcja: {lesson.title}</span>
          </Link>
        ) : (
          <span className="text-xs text-foreground-muted">
            {FOCUS_OPTIONS.find((o) => o.id === focus)?.label}
          </span>
        )}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (voiceOn) speech.cancel();
              setVoiceOn((v) => !v);
            }}
            aria-pressed={voiceOn}
            aria-label={voiceOn ? "Wycisz głos AI" : "Włącz głos AI"}
          >
            {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={end}>
            <X className="h-4 w-4" />
            Zakończ
          </Button>
        </div>
      </div>

      <div className="flex min-h-[40vh] flex-col gap-3" aria-live="polite">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} onReplay={(segments) => void speech.speak(segments)} />
        ))}
        {sending && (
          <p className="flex items-center gap-1.5 self-start text-xs text-foreground-muted" role="status">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            {messages.some((m) => m.pending) ? "Słucham i myślę…" : "AI myśli…"}
          </p>
        )}
        <div ref={endRef} />
      </div>

      {speech.supported && speech.missing.length > 0 && (
        <p className="text-xs text-foreground-muted">
          Twoje urządzenie nie ma głosu dla: {speech.missing.map((l) => VOICE_NAMES[l] ?? l).join(", ")}.
          Te części odpowiedzi są tylko napisane.
        </p>
      )}
      {hint && <p className="text-sm text-foreground-muted">{hint}</p>}
      {(error || recorder.error) && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-danger">{error ?? recorder.error}</p>
          {retry && (
            <Button variant="ghost" size="sm" onClick={retry}>
              <RotateCw className="h-3.5 w-3.5" />
              Spróbuj ponownie
            </Button>
          )}
        </div>
      )}

      <Card className="sticky bottom-24 flex flex-col items-center gap-3">
        {typing ? (
          <div className="flex w-full items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitText()}
              maxLength={MAX_TEXT_CHARS}
              disabled={sending}
              placeholder="Napisz, co chcesz powiedzieć…"
              aria-label="Twoja wypowiedź"
              className="h-11 w-full rounded-(--radius-control) border border-border bg-surface px-3 text-sm text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-70"
            />
            <Button size="icon" onClick={submitText} disabled={!draft.trim() || sending} aria-label="Wyślij">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => void toggleMic()}
              disabled={micDisabled}
              aria-label={recorder.recording ? "Zakończ nagrywanie i wyślij" : "Zacznij mówić"}
              className={cn(
                "press flex h-20 w-20 items-center justify-center rounded-full text-primary-foreground shadow-lg",
                "disabled:opacity-50",
                recorder.recording ? "animate-pulse bg-danger" : "bg-primary"
              )}
            >
              {recorder.recording ? <Square className="h-7 w-7" /> : <Mic className="h-8 w-8" />}
            </button>
            <p className="text-xs tabular-nums text-foreground-muted" role="status">
              {recorder.recording
                ? `Nagrywam… ${formatTime(recorder.elapsed)} / ${formatTime(MAX_RECORD_MS)} — dotknij, żeby wysłać`
                : speech.speaking
                  ? "AI mówi — dotknij mikrofonu, żeby jej przerwać"
                  : sending
                    ? "Chwileczkę…"
                    : "Dotknij i mów"}
            </p>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            recorder.cancel();
            setTyping((t) => !t);
          }}
          className="flex items-center gap-1.5 text-xs font-medium text-foreground-muted"
        >
          <Keyboard className="h-3.5 w-3.5" aria-hidden />
          {typing ? "Wolę mówić" : "Wolę pisać"}
        </button>
      </Card>
    </div>
  );
}

function MessageBubble({ message, onReplay }: { message: Message; onReplay: (segments: ReplySegment[]) => void }) {
  if (message.role === "user") {
    return (
      <div className="flex flex-col items-end">
        <div className="max-w-[85%] self-end rounded-(--radius-control) bg-primary-soft px-3 py-2 text-sm leading-relaxed text-primary">
          {message.pending ? (
            <span className="flex items-center gap-1.5 text-foreground-muted">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              Rozpoznaję mowę…
            </span>
          ) : (
            message.text
          )}
        </div>
        {message.corrections && message.corrections.length > 0 && (
          <div className="mt-1 flex max-w-[85%] flex-col gap-1 rounded-(--radius-control) border border-warning/30 bg-warning-soft px-3 py-2 text-xs text-foreground">
            {message.corrections.map((c, i) => (
              <p key={i}>
                <span className="font-medium text-danger">{c.wrong}</span>
                {" → "}
                <span className="font-medium text-accent">{c.correct}</span>
                {c.note && <span className="text-foreground-muted"> — {c.note}</span>}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="flex items-start gap-1.5">
      <div className="max-w-[85%] rounded-(--radius-control) bg-surface-muted px-3 py-2 text-sm leading-relaxed text-foreground">
        {(message.segments ?? [{ lang: "target" as const, text: message.text }]).map((s, i) =>
          s.lang === "pl" ? (
            <span key={i} className="block text-foreground-muted italic">
              <span className="mr-1 rounded bg-surface px-1 text-[10px] font-semibold not-italic">PL</span>
              {s.text}
            </span>
          ) : (
            <span key={i} className="block">
              {s.text}
            </span>
          )
        )}
      </div>
      {message.segments && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-foreground-muted"
          aria-label="Odtwórz jeszcze raz"
          onClick={() => onReplay(message.segments!)}
        >
          <Volume2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

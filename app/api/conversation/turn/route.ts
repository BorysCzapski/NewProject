// ============================================================================
// app/api/conversation/turn/route.ts
// POST (multipart): jedna tura głosowej rozmowy z AI w Linguo.
//   pola: audio (nagranie) ALBO text (wpisana wypowiedź) ALBO start=1 (AI zaczyna),
//         history (JSON), focus, stageId (etap Ścieżki nauki, opcjonalnie)
// Odpowiedź: zawsze JSON `{ ok, data: { transcript, reply } }` albo
// `{ ok: false, error, retryable, code?, transcript? }`. Gdy transkrypcja się udała,
// a odpowiedź modelu nie, błąd niesie `transcript` — klient ponawia samym tekstem,
// bez ponownego wysyłania nagrania. Brak sesji to 401, nie przekierowanie.
// ============================================================================
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { transcribeAudio } from "@/lib/ai";
import { isTransientError, withRetries } from "@/lib/reading/translate-core";
import {
  extensionForMime,
  isFocus,
  isLikelySilence,
  MAX_AUDIO_BYTES,
  MAX_TEXT_CHARS,
  sanitizeHistory,
  type ChatTurn,
  type ConversationFocus,
} from "@/lib/conversation/core";
import { loadLessonContext, replyToLearner, type LessonContext } from "@/lib/conversation/turn";
import type { TargetLanguage, UserLevel } from "@/lib/types/database";

export const dynamic = "force-dynamic";
/** Transkrypcja (do 2 prób po 12 s) + odpowiedź modelu (do 3 prób po 9 s). */
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function fail(error: string, status: number, extra: { retryable?: boolean; code?: string; transcript?: string } = {}) {
  return NextResponse.json({ ok: false, error, retryable: extra.retryable ?? false, ...extra }, { status });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  let user = null;
  try {
    ({
      data: { user },
    } = await supabase.auth.getUser());
  } catch {
    return fail("Nie udało się sprawdzić sesji. Spróbuj ponownie.", 503, { retryable: true });
  }
  if (!user) return fail("Sesja wygasła — zaloguj się ponownie.", 401);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Nieprawidłowe żądanie.", 400);
  }

  const focusRaw = form.get("focus");
  const focus: ConversationFocus = isFocus(focusRaw) ? focusRaw : "free";
  const stageId = String(form.get("stageId") ?? "");
  const start = form.get("start") === "1";
  const typed = String(form.get("text") ?? "").trim().slice(0, MAX_TEXT_CHARS);
  const audio = form.get("audio");

  let history: ChatTurn[] = [];
  try {
    history = sanitizeHistory(JSON.parse(String(form.get("history") ?? "[]")));
  } catch {
    history = [];
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("level, target_language")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("[conversation] profile lookup failed:", profileError);
    return fail("Nie udało się wczytać profilu. Spróbuj ponownie.", 503, { retryable: true });
  }
  if (!profile) return fail("Nie znaleziono profilu.", 404);
  const level = profile.level as UserLevel;
  const language = profile.target_language as TargetLanguage;

  // 1. Co powiedział uczeń: nagranie -> tekst, albo wpisany tekst, albo nic (start).
  let transcript: string | null = null;
  if (!start) {
    if (audio instanceof File && audio.size > 0) {
      if (audio.size > MAX_AUDIO_BYTES) return fail("Nagranie jest za długie — nagraj krótszą wypowiedź.", 413);
      try {
        const bytes = await audio.arrayBuffer();
        const type = audio.type || "audio/webm";
        const file = new File([bytes], `speech.${extensionForMime(type)}`, { type });
        transcript = await withRetries(() => transcribeAudio(file, { prompt: "Rozmowa z polskim uczniem języka obcego. A conversation with a Polish learner." }), {
          attempts: 2,
          timeoutMs: 12_000,
        });
      } catch (error) {
        console.error("[conversation] transcription failed:", error);
        const retryable = isTransientError(error);
        return fail("Nie udało się rozpoznać mowy. Spróbuj ponownie.", retryable ? 503 : 500, { retryable });
      }
    } else if (typed) {
      transcript = typed;
    } else {
      return fail("Brak wypowiedzi.", 400);
    }
    if (isLikelySilence(transcript)) {
      return fail("Nic nie usłyszałem — spróbuj mówić bliżej mikrofonu i trochę dłużej.", 200, { code: "silence" });
    }
  }

  // 2. Kontekst lekcji (bez niego rozmowa jest po prostu ogólna).
  let lesson: LessonContext | null = null;
  if (UUID.test(stageId)) {
    try {
      lesson = await loadLessonContext(supabase, stageId, language, level);
    } catch (error) {
      console.error("[conversation] lesson context failed:", error);
    }
  }

  // 3. Odpowiedź partnera.
  try {
    const reply = await replyToLearner({ language, level, focus, lesson, history, userText: transcript });
    return NextResponse.json({ ok: true, data: { transcript, reply } });
  } catch (error) {
    console.error("[conversation] reply failed:", error);
    const retryable = isTransientError(error);
    return fail("Nie udało się uzyskać odpowiedzi AI. Spróbuj ponownie.", retryable ? 503 : 500, {
      retryable,
      ...(transcript ? { transcript } : {}),
    });
  }
}

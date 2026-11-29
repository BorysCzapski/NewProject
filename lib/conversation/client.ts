// ============================================================================
// lib/conversation/client.ts
// Warstwa sieciowa rozmowy głosowej w przeglądarce: wysłanie jednej tury do
// /api/conversation/turn z limitem czasu, jednym ponowieniem błędów przejściowych
// i rozpoznawaniem odpowiedzi, która nie jest JSON-em (wygasła sesja = strona
// logowania, awaria bramki = HTML). Ta sama zasada co lib/reading/translate-client.ts.
// Bez zależności od serwera, więc działa w przeglądarce i w testach.
// ============================================================================
import type { AiReply, ChatTurn, ConversationFocus } from "@/lib/conversation/core";

export interface TurnData {
  /** Co rozpoznano z mowy ucznia (null, gdy to start rozmowy). */
  transcript: string | null;
  reply: AiReply;
}

export type TurnResult =
  | { ok: true; data: TurnData }
  | { ok: false; error: string; retryable: boolean; code?: string; transcript?: string };

export interface TurnRequest {
  /** Nagranie ALBO tekst ALBO start (AI zaczyna). */
  audio?: Blob;
  text?: string;
  start?: boolean;
  history: ChatTurn[];
  focus: ConversationFocus;
  stageId?: string | null;
}

const ENDPOINT = "/api/conversation/turn";
// Transkrypcja + odpowiedź modelu z ponowieniami po stronie serwera mieszczą się w 60 s.
const ATTEMPT_TIMEOUT_MS = 65_000;
const RETRY_DELAY_MS = 500;

function buildForm(request: TurnRequest, extension: string): FormData {
  const form = new FormData();
  if (request.start) form.set("start", "1");
  if (request.audio) form.set("audio", request.audio, `speech.${extension}`);
  if (request.text) form.set("text", request.text);
  form.set("history", JSON.stringify(request.history));
  form.set("focus", request.focus);
  if (request.stageId) form.set("stageId", request.stageId);
  return form;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });
}

async function attempt(request: TurnRequest, signal: AbortSignal): Promise<TurnResult> {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal.addEventListener("abort", onAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), ATTEMPT_TIMEOUT_MS);
  const extension = request.audio?.type.includes("mp4") ? "m4a" : "webm";

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      body: buildForm(request, extension),
      signal: controller.signal,
    });
    const isJson = (response.headers.get("content-type") ?? "").includes("application/json");
    if (!isJson) {
      if (response.redirected || response.status === 401 || response.status === 403) {
        return { ok: false, error: "Sesja wygasła — zaloguj się ponownie.", retryable: false };
      }
      return { ok: false, error: "Serwer chwilowo nie odpowiada.", retryable: response.status >= 500 };
    }
    try {
      return (await response.json()) as TurnResult;
    } catch {
      return { ok: false, error: "Serwer zwrócił nieprawidłową odpowiedź.", retryable: true };
    }
  } catch (error) {
    if (signal.aborted) throw error; // użytkownik poszedł dalej — to nie błąd do pokazania
    return {
      ok: false,
      error: controller.signal.aborted ? "Serwer zbyt długo odpowiada." : "Brak połączenia z serwerem.",
      retryable: true,
    };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
  }
}

/** Jedna tura z jednym automatycznym ponowieniem błędu przejściowego. */
export async function sendTurn(request: TurnRequest, signal: AbortSignal): Promise<TurnResult> {
  let result = await attempt(request, signal);
  // Błąd z `transcript` ponawia klient samym tekstem (bez ponownego wysyłania nagrania).
  if (!result.ok && result.retryable && !result.transcript) {
    await sleep(RETRY_DELAY_MS, signal);
    result = await attempt(request, signal);
  }
  return result;
}

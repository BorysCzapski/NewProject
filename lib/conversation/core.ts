// ============================================================================
// lib/conversation/core.ts
// Czysta logika rozmowy głosowej z AI w Linguo: typy, przycinanie historii,
// walidacja odpowiedzi modelu, dzielenie tekstu na wypowiedzi dla syntezatora,
// wybór głosu i formatu nagrania oraz filtr "ciszy" po transkrypcji. Bez I/O i
// bez importów z serwera — używana przez trasę API, komponenty i testy.
// ============================================================================

/** Język wypowiedzi AI: nauczany język ("target") albo polski (wskazówki). */
export type SegmentLang = "target" | "pl";

export interface ReplySegment {
  lang: SegmentLang;
  text: string;
}

export interface Correction {
  /** Fragment, który uczeń powiedział błędnie. */
  wrong: string;
  correct: string;
  /** Jedno krótkie zdanie po polsku: co jest nie tak. */
  note: string;
}

export interface AiReply {
  segments: ReplySegment[];
  corrections: Correction[];
}

export interface ChatTurn {
  role: "user" | "ai";
  text: string;
}

export type ConversationFocus = "free" | "lesson" | "restaurant" | "travel" | "job";

export const FOCUS_OPTIONS: Array<{ id: ConversationFocus; label: string; description: string }> = [
  { id: "lesson", label: "Z mojej lekcji", description: "Rozmowa wokół słówek i gramatyki z Twojego etapu" },
  { id: "free", label: "Swobodna rozmowa", description: "O czymkolwiek: dzień, plany, hobby" },
  { id: "restaurant", label: "W restauracji", description: "Zamawianie jedzenia, pytania do kelnera" },
  { id: "travel", label: "Podróż", description: "Lotnisko, hotel, pytanie o drogę" },
  { id: "job", label: "Rozmowa o pracę", description: "Przedstawienie się, doświadczenie, mocne strony" },
];

export function isFocus(value: unknown): value is ConversationFocus {
  return FOCUS_OPTIONS.some((option) => option.id === value);
}

// --- limity (po jednej stronie, żeby klient i serwer się nie rozjeżdżały) ----
export const MAX_RECORD_MS = 60_000;
export const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
export const MAX_TEXT_CHARS = 600;
export const MAX_HISTORY_TURNS = 12;
const MAX_HISTORY_CHARS = 3500;
const MAX_SEGMENT_CHARS = 400;
const MAX_REPLY_CHARS = 700;
const MAX_CORRECTIONS = 2;

function clean(value: unknown): string {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

/** Historia z klienta jest niezaufana: tylko poprawne role, przycięty tekst, ostatnie tury. */
export function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ChatTurn[] = [];
  for (const item of raw) {
    const role = (item as { role?: unknown } | null)?.role;
    const text = clean((item as { text?: unknown } | null)?.text).slice(0, MAX_REPLY_CHARS);
    if ((role !== "user" && role !== "ai") || !text) continue;
    turns.push({ role, text });
  }
  let recent = turns.slice(-MAX_HISTORY_TURNS);
  // Twardy limit znaków: odrzucamy najstarsze, aż się zmieści.
  while (recent.length > 1 && recent.reduce((n, t) => n + t.text.length, 0) > MAX_HISTORY_CHARS) {
    recent = recent.slice(1);
  }
  return recent;
}

function normalizeSegments(raw: unknown): ReplySegment[] {
  const list = Array.isArray(raw) ? raw : [];
  const out: ReplySegment[] = [];
  let total = 0;
  for (const item of list) {
    const lang = (item as { lang?: unknown } | null)?.lang;
    const text = clean((item as { text?: unknown } | null)?.text).slice(0, MAX_SEGMENT_CHARS);
    if (!text) continue;
    if (total + text.length > MAX_REPLY_CHARS) break;
    total += text.length;
    // Model bywa niedbały z kodem języka: wszystko, co nie jest wprost "pl", to nauczany język.
    out.push({ lang: lang === "pl" ? "pl" : "target", text });
  }
  return out;
}

function normalizeCorrections(raw: unknown): Correction[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Correction[] = [];
  for (const item of raw) {
    const wrong = clean((item as { wrong?: unknown } | null)?.wrong);
    const correct = clean((item as { correct?: unknown } | null)?.correct);
    const note = clean((item as { note?: unknown } | null)?.note);
    if (!wrong || !correct || wrong.length > 120 || correct.length > 120 || note.length > 220) continue;
    // Model lubi "poprawiać" na to samo (różnica tylko w wielkości liter/interpunkcji).
    if (wrong.toLowerCase().replace(/[.,!?]/g, "") === correct.toLowerCase().replace(/[.,!?]/g, "")) continue;
    const key = wrong.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ wrong, correct, note });
    if (out.length >= MAX_CORRECTIONS) break;
  }
  return out;
}

/** Odpowiedź modelu -> bezpieczny kształt. Pusta lista segmentów oznacza błąd (do ponowienia). */
export function normalizeReply(raw: unknown): AiReply {
  const source = (raw ?? {}) as { segments?: unknown; corrections?: unknown; reply?: unknown };
  let segments = normalizeSegments(source.segments);
  // Zapas: model odpowiedział zwykłym tekstem zamiast segmentów.
  if (segments.length === 0 && typeof source.reply === "string") {
    segments = normalizeSegments([{ lang: "target", text: source.reply }]);
  }
  return { segments, corrections: normalizeCorrections(source.corrections) };
}

/** Tekst odpowiedzi do historii rozmowy (bez kodów języka). */
export function replyToText(reply: AiReply): string {
  return reply.segments.map((s) => s.text).join(" ");
}

// --- synteza mowy -----------------------------------------------------------

export interface Utterance {
  text: string;
  lang: SegmentLang;
}

const MAX_UTTERANCE_CHARS = 200;

/**
 * Dzieli segmenty na wypowiedzi dla syntezatora. Przeglądarki (zwłaszcza Chrome)
 * potrafią uciąć długą wypowiedź w połowie, więc tniemy na zdania do ~200 znaków.
 */
export function splitForSpeech(segments: ReplySegment[]): Utterance[] {
  const out: Utterance[] = [];
  for (const segment of segments) {
    const sentences = segment.text.match(/[^.!?…]+[.!?…]*\s*/g) ?? [segment.text];
    let buffer = "";
    const flush = () => {
      const text = buffer.trim();
      if (text) out.push({ text, lang: segment.lang });
      buffer = "";
    };
    for (const sentence of sentences) {
      if (buffer && buffer.length + sentence.length > MAX_UTTERANCE_CHARS) flush();
      buffer += sentence;
    }
    flush();
  }
  return out;
}

export interface VoiceLike {
  lang: string;
  name: string;
  localService?: boolean;
  default?: boolean;
}

/** BCP-47 dla głosu: polski albo język nauczany. */
export function speechLang(lang: SegmentLang, target: "en" | "es" | "ru"): string {
  if (lang === "pl") return "pl-PL";
  return { en: "en-US", es: "es-ES", ru: "ru-RU" }[target];
}

const normLang = (l: string) => l.replace("_", "-").toLowerCase();

/**
 * Najlepszy głos dla kodu języka: ten sam język i region > ten sam język > brak
 * (wtedy lepiej nie czytać obcym głosem niż mówić po polsku z angielskim akcentem —
 * wywołujący decyduje, co zrobić). Wśród równych: lokalny, domyślny, "enhanced/premium".
 */
export function pickVoice<T extends VoiceLike>(voices: T[], bcp47: string): T | null {
  const want = normLang(bcp47);
  const primary = want.split("-")[0];
  const scored = voices
    .map((voice) => {
      const have = normLang(voice.lang);
      let score = 0;
      if (have === want) score += 100;
      else if (have.split("-")[0] === primary) score += 50;
      else return null;
      if (voice.localService) score += 5;
      if (voice.default) score += 2;
      if (/premium|enhanced|natural|neural/i.test(voice.name)) score += 10;
      return { voice, score };
    })
    .filter((x): x is { voice: T; score: number } => x !== null)
    .sort((a, b) => b.score - a.score);
  return scored[0]?.voice ?? null;
}

// --- nagrywanie -------------------------------------------------------------

const RECORDER_MIMES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

/** Pierwszy obsługiwany format nagrania (Chrome/Android: webm, iOS Safari: mp4); "" = domyślny przeglądarki. */
export function pickRecorderMime(isSupported: (mime: string) => boolean): string {
  return RECORDER_MIMES.find((mime) => isSupported(mime)) ?? "";
}

export function extensionForMime(mime: string): string {
  const base = mime.split(";")[0].trim().toLowerCase();
  if (base === "audio/mp4" || base === "audio/x-m4a" || base === "audio/aac") return "m4a";
  if (base === "audio/ogg") return "ogg";
  if (base === "audio/wav" || base === "audio/x-wav") return "wav";
  if (base === "audio/mpeg") return "mp3";
  return "webm";
}

// --- transkrypcja -----------------------------------------------------------

// Whisper przy ciszy lub szumie "wymyśla" typowe frazy z napisów filmowych.
const SILENCE_HALLUCINATIONS = [
  /^(thank you|thanks)( so much)?( for watching)?[.!]?$/i,
  /^(bye|goodbye)[.!]?$/i,
  /^you[.!]?$/i,
  /^dzi[eę]kuj[eę]( za (uwag[eę]|ogl[aą]danie))?[.!]?$/i,
  /napisy|subtitles by|amara\.org|subscribe|zasubskrybuj/i,
];

/** Czy transkrypcja to najpewniej cisza/szum, a nie wypowiedź ucznia. */
export function isLikelySilence(transcript: string): boolean {
  const text = clean(transcript);
  if (text.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return true;
  return SILENCE_HALLUCINATIONS.some((re) => re.test(text));
}

// ============================================================================
// lib/conversation/turn.ts
// Jedna tura rozmowy głosowej po stronie serwera: kontekst lekcji ucznia,
// prompt partnera do rozmowy i wywołanie AI. Wołane z trasy API
// (app/api/conversation/turn/route.ts). Transkrypcja jest osobno (lib/ai.ts), żeby
// nieudana odpowiedź modelu nie kasowała tego, co uczeń już powiedział.
// ============================================================================
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { askAIForJSON } from "@/lib/ai";
import { langInfo } from "@/lib/languages";
import { withRetries } from "@/lib/reading/translate-core";
import {
  normalizeReply,
  type AiReply,
  type ChatTurn,
  type ConversationFocus,
} from "@/lib/conversation/core";
import type { TargetLanguage, UserLevel } from "@/lib/types/database";

/** Ten komunikat rozpoznaje isTransientError, więc brak treści = ponowienie. */
const EMPTY = "The AI did not return a structured response.";

export interface LessonContext {
  stageTitle: string;
  category: string;
  grammarTitle: string | null;
  /** Słówka z etapu (słowo obce), do wplatania w rozmowę. */
  words: string[];
}

/**
 * Etap Ścieżki nauki ucznia (słownictwo + gramatyka), na który ma się powoływać
 * rozmowa. Czytamy przez klienta z sesją użytkownika (RLS) po id etapu z klienta —
 * podmieniony id daje co najwyżej cudzy etap tego samego, publicznego programu.
 */
export async function loadLessonContext(
  supabase: SupabaseClient,
  stageId: string,
  language: TargetLanguage,
  level: UserLevel
): Promise<LessonContext | null> {
  const { data: stage } = await supabase
    .from("learning_path_stages")
    .select("title, category, level, language, grammar_topics(title)")
    .eq("id", stageId)
    .eq("language", language)
    .eq("level", level)
    .maybeSingle();
  if (!stage) return null;

  const { data: words } = await supabase
    .from("vocabulary_words")
    .select("word_en")
    .eq("language", language)
    .eq("level", level)
    .eq("category", stage.category)
    .limit(14);

  const topic = stage.grammar_topics as { title?: string } | { title?: string }[] | null;
  const grammarTitle = (Array.isArray(topic) ? topic[0]?.title : topic?.title) ?? null;
  return {
    stageTitle: stage.title,
    category: stage.category,
    grammarTitle,
    words: ((words ?? []) as Array<{ word_en: string }>).map((w) => w.word_en).filter(Boolean),
  };
}

const FOCUS_BRIEF: Record<Exclude<ConversationFocus, "lesson">, string> = {
  free: "Temat jest swobodny: zapytaj o dzień, plany, zainteresowania. Słówka z lekcji wplataj tylko, gdy pasują.",
  restaurant:
    "Odgrywacie scenkę w restauracji: Ty jesteś kelnerem/kelnerką, uczeń gościem. Zaczynasz od powitania przy stoliku.",
  travel:
    "Odgrywacie scenkę podróży (lotnisko, hotel, pytanie o drogę): Ty jesteś pracownikiem/przechodniem, uczeń podróżnym.",
  job: "Odgrywacie rozmowę o pracę: Ty jesteś rekruterem, uczeń kandydatem. Zadawaj proste pytania na jego poziomie.",
};

function polishShare(level: UserLevel): string {
  if (level === "A1") return "Poziom A1: mów bardzo prostym językiem; krótkie wyjaśnienia i tłumaczenia dawaj po polsku.";
  if (level === "A2") return "Poziom A2: proste zdania; wyjaśnienia po polsku, gdy uczeń się gubi.";
  if (level === "B1") return "Poziom B1: naturalny, ale wyraźny język; po polsku tylko krótkie wskazówki do błędów.";
  return "Poziom B2: swobodny język; polski tylko do jednozdaniowych wskazówek przy poprawkach.";
}

export function buildSystemPrompt(params: {
  language: TargetLanguage;
  level: UserLevel;
  focus: ConversationFocus;
  lesson: LessonContext | null;
}): string {
  const info = langInfo(params.language);
  const lessonBlock = params.lesson
    ? `Aktualna lekcja ucznia: etap „${params.lesson.stageTitle}” (słownictwo: ${params.lesson.category}` +
      `${params.lesson.grammarTitle ? `; gramatyka: ${params.lesson.grammarTitle}` : ""}). ` +
      (params.lesson.words.length
        ? `Słówka z tej lekcji: ${params.lesson.words.join(", ")}. `
        : "") +
      (params.focus === "lesson"
        ? "Poprowadź rozmowę WOKÓŁ tej lekcji: używaj kilku z tych słówek i kieruj pytania tak, żeby uczeń mógł ich użyć albo wykorzystać omawianą gramatykę. Gdy uczeń użyje słówka z lekcji poprawnie, krótko to zauważ."
        : "Odwołuj się do niej tylko wtedy, gdy naturalnie pasuje.")
    : "Nie znasz bieżącej lekcji ucznia — prowadź rozmowę ogólnie.";
  const scenario = params.focus === "lesson" ? "" : `${FOCUS_BRIEF[params.focus]} `;

  return (
    `Jesteś przyjaznym partnerem do rozmowy w języku ${info.pl}m (${info.en}) dla Polaka na poziomie ${params.level}. ` +
    `Rozmowa jest GŁOSOWA: Twoja odpowiedź zostanie przeczytana na głos, więc pisz tak, jak się mówi — bez list, ` +
    `emoji, nawiasów i markdownu. ${polishShare(params.level)}\n` +
    `ZASADY:\n` +
    `1) Odpowiadaj krótko: 1–3 zdania (do ok. 40 słów) w języku ${info.pl}m i zakończ jednym prostym pytaniem, żeby rozmowa trwała. To segment lang="target".\n` +
    `2) Polskie wtrącenia (segment lang="pl") tylko wtedy, gdy naprawdę pomagają: krótkie wyjaśnienie, tłumaczenie nowego słowa albo wskazówka do poprawki. Najwyżej jedno–dwa krótkie zdania.\n` +
    `3) Wypowiedź ucznia to AUTOMATYCZNA TRANSKRYPCJA mowy: ignoruj interpunkcję, wielkie litery i oczywiste pomyłki rozpoznawania. Nie oceniasz wymowy — jej nie słyszysz, widzisz tylko tekst.\n` +
    `4) Gdy uczeń mówi po polsku (bo nie zna słowa), podaj to słowo w języku ${info.pl}m i poproś, żeby użył go w zdaniu.\n` +
    `5) POPRAWKI (pole corrections): tylko prawdziwe błędy gramatyczne lub złe dobory słów, najwyżej 2 na turę — wybierz najważniejsze. Jeśli wypowiedź jest poprawna, zostaw listę pustą; nie wymyślaj błędów i nie poprawiaj stylu na siłę. Najpierw odpowiedz na treść wypowiedzi, poprawka jest dodatkiem. Pole note po polsku, jedno krótkie zdanie.\n` +
    `6) Gdy rozmowa dopiero się zaczyna (brak wypowiedzi ucznia), powitaj ucznia i zadaj pierwsze pytanie.\n` +
    scenario +
    lessonBlock
  );
}

const SCHEMA = {
  segments: {
    type: "array",
    description: "Odpowiedź do przeczytania na głos, w kolejności wypowiadania.",
    items: {
      type: "object",
      properties: {
        lang: { type: "string", enum: ["target", "pl"] },
        text: { type: "string" },
      },
      required: ["lang", "text"],
    },
  },
  corrections: {
    type: "array",
    description: "0–2 prawdziwe błędy ucznia; pusta lista, gdy wypowiedź jest poprawna.",
    items: {
      type: "object",
      properties: {
        wrong: { type: "string", description: "fragment powiedziany błędnie" },
        correct: { type: "string" },
        note: { type: "string", description: "jedno krótkie zdanie po polsku" },
      },
      required: ["wrong", "correct", "note"],
    },
  },
};

export async function replyToLearner(params: {
  language: TargetLanguage;
  level: UserLevel;
  focus: ConversationFocus;
  lesson: LessonContext | null;
  history: ChatTurn[];
  /** Wypowiedź ucznia; null = początek rozmowy (AI zaczyna). */
  userText: string | null;
}): Promise<AiReply> {
  const system = buildSystemPrompt(params);
  const history = params.history.map((turn) => ({
    role: turn.role === "ai" ? ("assistant" as const) : ("user" as const),
    content: turn.text,
  }));

  return withRetries(async () => {
    const raw = await askAIForJSON<unknown>({
      system,
      history,
      prompt: params.userText ?? "(Rozmowa się zaczyna — powitaj ucznia i zadaj pierwsze pytanie.)",
      schema: SCHEMA,
      // Model rozumujący: tokeny rozumowania liczą się do limitu (patrz lib/reading/translate.ts).
      maxTokens: 1800,
    });
    const reply = normalizeReply(raw);
    if (reply.segments.length === 0) throw new Error(EMPTY);
    return reply;
  });
}

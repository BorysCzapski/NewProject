// ============================================================================
// lib/fiszki/adapt.ts
// Przejściówka: hasło leksykonu -> VocabularyWord. Trzy starsze trenery (karty,
// quiz znaczeń, łączenie) pracują na słowach w kształcie VocabularyWord; dzięki
// przejściówce działają też na taliach leksykonu bez przepisywania ich UI.
// Czysta logika, bez I/O.
// ============================================================================
import type { LexiconEntry, UserLevel, VocabularyWord } from "@/lib/types/database";

type EntryLike = Pick<LexiconEntry, "id" | "term" | "translation_pl" | "example"> &
  Partial<Pick<LexiconEntry, "definition_en">>;

/** Hasło ma gotowe tłumaczenie — tylko takie da się ćwiczyć bez AI. */
export function isPracticeReady(entry: Pick<LexiconEntry, "translation_pl">): boolean {
  return entry.translation_pl.trim().length > 0;
}

export function entryToWord(
  entry: EntryLike,
  deckTitle: string,
  level: UserLevel
): VocabularyWord & { definition_en?: string } {
  return {
    id: entry.id,
    language: "en",
    level,
    // Kategoria służy quizowi do dobierania podobnych rozpraszaczy: w obrębie
    // talii to wystarczy, a łączenie zapisuje ją jako nazwę rundy.
    category: deckTitle,
    word_en: entry.term,
    translation_pl: entry.translation_pl.trim(),
    example_sentence: entry.example.trim() || null,
    // Definicję pokazują fiszki; słowa wg poziomu jej nie mają.
    ...(entry.definition_en?.trim() ? { definition_en: entry.definition_en.trim() } : {}),
    // Hasło leksykonu nie niesie daty, a trenery jej nie czytają.
    created_at: "",
  };
}

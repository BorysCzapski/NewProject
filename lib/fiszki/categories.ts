// Kategorie talii w menu "Fiszki". Talia spoza listy trafia do ostatniej.
export const DECK_CATEGORIES: { title: string; matches: (slug: string) => boolean }[] = [
  { title: "Business English: działy", matches: (slug) => slug.startsWith("business-english-unit-") },
  { title: "Business English: ćwiczenia", matches: (slug) => slug === "business-english-cwiczenia" },
  { title: "Pozostałe słownictwo", matches: () => true },
];

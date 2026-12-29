#!/usr/bin/env node
// Buduje z surowych list: lexicon/01_daily_words.sql (EF), lexicon/02_phrasal_verbs.sql (UMN)
// matura/19_vocab_phrasal_verbs.sql (testyourenglish.pl)
// (supabase/seed/lexicon/ef-top-3000.txt, jedno hasło na linię, kolejność = ranga częstości).
//
//   node scripts/build-lexicon-seed.mjs
//
// Pomija wpisy, które nie są słowami do nauki (skróty, wykrzyknik-chrząknięcie,
// końcówka "n't", tytuły grzecznościowe) oraz wulgaryzm. Ranga pozostaje
// pozycją z oryginalnej listy, więc pominięcia zostawiają dziury, nie przesuwają reszty.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const DIR = join(resolve(HERE, '..'), 'supabase', 'seed', 'lexicon')

const SKIP = new Set(["n't", 'mm-hmm', 'ie', 'etc', 'AM', 'PM', 'vs', 'Mr', 'Mrs', 'Ms', 'shit'])

const lines = readFileSync(join(DIR, 'ef-top-3000.txt'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean)

const rows = []
const skipped = []
lines.forEach((term, i) => {
  if (SKIP.has(term)) skipped.push(term)
  else rows.push({ rank: i + 1, term })
})

const q = (s) => `'${s.replace(/'/g, "''")}'`

const sql = `-- Wygenerowane przez scripts/build-lexicon-seed.mjs — nie edytuj ręcznie.
-- Źródło: EF English Resources, "Top 3000 words"
-- (https://www.ef.com/wwen/english-resources/english-vocabulary/top-3000-words/).
-- ${rows.length} haseł; pominięte (nie-słowa/wulgaryzm): ${skipped.join(', ')}.
-- Tłumaczenia i przykłady dopisuje AI przy pierwszym użyciu (lib/lexicon/enrich.ts).
insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values (
  'ef-top-3000',
  'Codzienne słówka',
  '3000 najczęstszych angielskich słów, od najpopularniejszych',
  'word',
  'EF English Resources — Top 3000 words',
  'https://www.ef.com/wwen/english-resources/english-vocabulary/top-3000-words/',
  1
)
on conflict (slug) do nothing;

insert into lexicon_entries (deck_id, rank, term)
select d.id, v.rank, v.term
from lexicon_decks d
cross join (values
${rows.map((r) => `  (${r.rank}, ${q(r.term)})`).join(',\n')}
) as v(rank, term)
where d.slug = 'ef-top-3000'
on conflict (deck_id, term) do nothing;
`
writeFileSync(join(DIR, '01_daily_words.sql'), sql)
console.log(`✓ EF: ${rows.length} haseł, pominięto ${skipped.length}: ${skipped.join(', ')}`)

// --- UMN: 150 most common phrasal verbs ------------------------------------
// Linia: "* Back up: sens; sens; sens". Hasło zapisujemy małymi literami,
// definicję dosłownie (łącznie z literówkami ze strony źródłowej).
const umn = readFileSync(join(DIR, 'umn-phrasal-verbs.txt'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean)
  .map((line, i) => {
    const m = line.match(/^\*\s*([^:]+):\s*(.+)$/)
    if (!m) throw new Error(`Nie umiem sparsować linii ${i + 1}: ${line}`)
    return { rank: i + 1, term: m[1].trim().toLowerCase(), definition: m[2].trim() }
  })
const seenTerms = new Set()
for (const r of umn) {
  if (seenTerms.has(r.term)) throw new Error(`Duplikat hasła: ${r.term}`)
  seenTerms.add(r.term)
}

const phrasalSql = `-- Wygenerowane przez scripts/build-lexicon-seed.mjs — nie edytuj ręcznie.
-- Źródło: University of Minnesota CCAPS, "150 Most Common Phrasal Verbs"
-- (https://ccaps.umn.edu/esl-resources/students/vocabulary/150-most-common-phrasal-verbs).
-- ${umn.length} czasowników frazowych z angielskimi znaczeniami ze źródła (definition_en).
-- Polskie tłumaczenia i przykłady dopisuje AI przy pierwszym użyciu (lib/lexicon/enrich.ts).
insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values (
  'umn-phrasal-verbs',
  'Czasowniki frazowe',
  '${umn.length} najczęstszych czasowników frazowych, w kolejności alfabetycznej listy UMN',
  'phrase',
  'UMN CCAPS — 150 Most Common Phrasal Verbs',
  'https://ccaps.umn.edu/esl-resources/students/vocabulary/150-most-common-phrasal-verbs',
  2
)
on conflict (slug) do nothing;

insert into lexicon_entries (deck_id, rank, term, definition_en, part_of_speech)
select d.id, v.rank, v.term, v.definition_en, 'czasownik frazowy'
from lexicon_decks d
cross join (values
${umn.map((r) => `  (${r.rank}, ${q(r.term)}, ${q(r.definition)})`).join(',\n')}
) as v(rank, term, definition_en)
where d.slug = 'umn-phrasal-verbs'
on conflict (deck_id, term) do nothing;
`
writeFileSync(join(DIR, '02_phrasal_verbs.sql'), phrasalSql)
console.log(`✓ UMN: ${umn.length} czasowników frazowych`)

// --- Matura: phrasal verbs (testyourenglish.pl) -----------------------------
// Blok w pliku: "* hasło – tłumaczenie", pusta linia, zdanie EN, zdanie PL.
// Wpis „turn on / turn off – włączać / wyłączać" rozbijamy na dwa hasła (wpisywanie
// „turn on / turn off" w trenerze byłoby niewykonalne); przykład z źródła dostaje
// pierwsze, drugie zostaje bez przykładu — niczego nie dopisujemy od siebie.
const blocks = readFileSync(join(DIR, '..', 'matura', 'phrasal-verbs-source.txt'), 'utf8')
  .split(/\n\s*\n(?=\* )/)
  .map((b) => b.trim())
  .filter(Boolean)

const pv = []
for (const block of blocks) {
  const lines = block.split('\n').map((l) => l.trim()).filter(Boolean)
  const head = lines[0].match(/^\*\s*(.+?)\s+[–-]\s+(.+)$/)
  if (!head || lines.length !== 3) throw new Error(`Zły blok phrasal verb:\n${block}`)
  const [, term, pl] = head
  const [ex, exPl] = [lines[1], lines[2]]
  if (term.includes(' / ') && pl.includes(' / ')) {
    const terms = term.split(' / ')
    const pls = pl.split(' / ')
    if (terms.length !== pls.length) throw new Error(`Niezgodne warianty: ${term}`)
    terms.forEach((t, i) => pv.push({ term: t.trim(), pl: pls[i].trim(), ex: i === 0 ? ex : '', exPl: i === 0 ? exPl : '' }))
  } else {
    pv.push({ term, pl, ex, exPl })
  }
}
const pvTerms = new Set()
for (const r of pv) {
  if (pvTerms.has(r.term)) throw new Error(`Duplikat phrasal verb: ${r.term}`)
  pvTerms.add(r.term)
}

const pvSql = `-- Wygenerowane przez scripts/build-lexicon-seed.mjs — nie edytuj ręcznie.
-- ============================================================================
-- supabase/seed/matura/19_vocab_phrasal_verbs.sql
-- Blok „Phrasal verbs na maturze" w banku słownictwa angielskiego.
-- Źródło: testyourenglish.pl, „Phrasal verbs na maturze"
-- (https://testyourenglish.pl/wiedza/phrasal-verbs-na-maturze/) — hasło,
-- tłumaczenie i zdanie przykładowe z tłumaczeniem, wszystko ze źródła.
-- ${pv.length} haseł. Nieniszczący i idempotentny (nie kasuje banku).
-- ============================================================================

insert into matura_vocab_topics (language, slug, title, title_target, description, order_index) values
  ('en', 'phrasal-verbs', 'Phrasal verbs', 'Phrasal verbs',
   'Czasowniki frazowe, które najczęściej pojawiają się na maturze. Źródło: testyourenglish.pl.', 17)
on conflict do nothing;

insert into matura_vocab_entries (topic_id, level, term, part_of_speech, translation_pl, example, example_pl, note, order_index)
select t.id, 'podstawowa'::matura_level, v.term, 'czasownik frazowy', v.pl, v.ex, v.ex_pl, '', v.ord
from (select id from matura_vocab_topics where language = 'en' and slug = 'phrasal-verbs') t,
(values
${pv.map((r, i) => `  (${i + 1}, ${q(r.term)}, ${q(r.pl)}, ${q(r.ex)}, ${q(r.exPl)})`).join(',\n')}
) as v(ord, term, pl, ex, ex_pl)
on conflict (topic_id, term) do nothing;
`
writeFileSync(join(DIR, '..', 'matura', '19_vocab_phrasal_verbs.sql'), pvSql)
console.log(`✓ Matura phrasal verbs: ${pv.length} haseł`)

// --- Business English: działy 5, 6, 7 (z definicjami po angielsku) -----------
// Linia: "hasło | warianty | PL | definicja EN | przykład EN | przykład PL";
// nagłówek "# UNIT n: Tytuł" zaczyna dział (osobną talię). Skrypt SQL zastępuje
// też dawne talie zbiorcze: przenosi postęp nauki na hasła działów i je usuwa.
const units = []
for (const raw of readFileSync(join(DIR, 'business-texts-source.txt'), 'utf8').split('\n')) {
  const line = raw.trim()
  const head = line.match(/^# UNIT (\d+): (.+)$/)
  if (head) units.push({ number: Number(head[1]), title: head[2], rows: [] })
  if (!line || line.startsWith('#')) continue
  const parts = line.split('|').map((p) => p.trim())
  const [term, alts, pl, def, ex, exPl] = parts
  if (!units.length || parts.length !== 6 || !term || !pl || !def || !ex || !exPl)
    throw new Error(`Business English: oczekiwano 6 pól pod nagłówkiem działu: ${line}`)
  units.at(-1).rows.push({ term, alternatives: alts ? alts.split('/').map((a) => a.trim()).filter(Boolean) : [], pl, def, ex, exPl })
}
const allTerms = units.flatMap((u) => u.rows.map((r) => r.term))
if (new Set(allTerms).size !== allTerms.length) throw new Error('Business English: duplikat hasła')

const slug = (u) => `business-english-unit-${u.number}`
const oldDecks = `('business-english-5-7', 'business-english-teksty')`

const unitSql = (u, i) => `insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values (${q(slug(u))}, ${q(`Business English: dział ${u.number}`)}, ${q(`${u.title} — słówka z definicjami`)}, 'word',
  ${q(`Podręcznik Business English — dział ${u.number}`)}, '', ${3 + i})
on conflict (slug) do nothing;

-- hasła z talii zbiorczej „słówka z tekstów” przechodzą do działu (ten sam id, więc postęp zostaje)
update lexicon_entries e
set deck_id = (select id from lexicon_decks where slug = ${q(slug(u))}), rank = e.rank + 200000
where e.deck_id = (select id from lexicon_decks where slug = 'business-english-teksty')
  and e.term in (${u.rows.map((r) => q(r.term)).join(', ')});

update lexicon_entries set rank = rank + 100000
where deck_id = (select id from lexicon_decks where slug = ${q(slug(u))});

insert into lexicon_entries (deck_id, rank, term, alternatives, translation_pl, definition_en, example, example_pl, enriched_at)
select d.id, v.rank, v.term, v.alternatives, v.translation_pl, v.definition_en, v.example, v.example_pl, now()
from lexicon_decks d
cross join (values
${u.rows.map((r, n) => `  (${n + 1}, ${q(r.term)}, ${r.alternatives.length ? `array[${r.alternatives.map(q).join(', ')}]::text[]` : `array[]::text[]`}, ${q(r.pl)}, ${q(r.def)}, ${q(r.ex)}, ${q(r.exPl)})`).join(',\n')}
) as v(rank, term, alternatives, translation_pl, definition_en, example, example_pl)
where d.slug = ${q(slug(u))}
on conflict (deck_id, term) do update
  set rank = excluded.rank,
      alternatives = excluded.alternatives,
      translation_pl = excluded.translation_pl,
      definition_en = excluded.definition_en,
      example = excluded.example,
      example_pl = excluded.example_pl,
      enriched_at = coalesce(lexicon_entries.enriched_at, excluded.enriched_at);
`

const carry = (table) => `update ${table} p
set entry_id = n.id
from lexicon_entries o
join lexicon_decks od on od.id = o.deck_id and od.slug = 'business-english-5-7'
join lexicon_entries n on n.term = case o.term when 'contracts' then 'contract' else o.term end
join lexicon_decks nd on nd.id = n.deck_id and nd.slug like 'business-english-unit-%'
where p.entry_id = o.id
  and not exists (select 1 from ${table} x where x.user_id = p.user_id and x.entry_id = n.id);
`

writeFileSync(
  join(DIR, '03_business_english.sql'),
  `-- Wygenerowane przez scripts/build-lexicon-seed.mjs — nie edytuj ręcznie.
-- Talie „Business English: dział 5 / 6 / 7” (${units.map((u) => u.rows.length).join(' / ')} haseł).
-- Źródło: lexicon/business-texts-source.txt. Idempotentny.
begin;

${units.map(unitSql).join('\n')}
-- postęp ze starej talii 5–7 przechodzi na to samo słowo w dziale
${['lexicon_progress', 'lexicon_spelling_progress', 'lexicon_recall_progress'].map(carry).join('\n')}
delete from lexicon_decks where slug in ${oldDecks};

commit;
`
)
console.log(`✓ Business English: ${units.map((u) => `dział ${u.number} — ${u.rows.length}`).join(', ')}`)

// --- Business English: słówka z ćwiczeń (Vocabulary, Word Bank), działy 5–7 ---
// Linia: "hasło | warianty | PL | przykład EN | przykład PL". Osobna talia i
// osobna kategoria w menu Fiszek (lib/fiszki/categories.ts).
const exercises = readFileSync(join(DIR, 'business-english-source.txt'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((line, i) => {
    const parts = line.split('|').map((p) => p.trim())
    const [term, alts, pl, ex, exPl] = parts
    if (parts.length !== 5 || !term || !pl || !ex || !exPl)
      throw new Error(`Słówka z ćwiczeń: oczekiwano 5 pól: ${line}`)
    return { rank: i + 1, term, alternatives: alts ? alts.split('/').map((a) => a.trim()).filter(Boolean) : [], pl, ex, exPl }
  })
if (new Set(exercises.map((r) => r.term)).size !== exercises.length) throw new Error('Słówka z ćwiczeń: duplikat hasła')

// Nowej talii oddajemy postęp tych samych słów z talii działów (tylko tam, gdzie
// jeszcze go nie ma).
const copy = (table) => `insert into ${table} (user_id, entry_id, box, correct_count, incorrect_count, status, last_reviewed_at, next_review_at)
select p.user_id, n.id, p.box, p.correct_count, p.incorrect_count, p.status, p.last_reviewed_at, p.next_review_at
from ${table} p
join lexicon_entries o on o.id = p.entry_id
join lexicon_decks od on od.id = o.deck_id and od.slug like 'business-english-unit-%'
join lexicon_entries n on n.term = case o.term when 'contract' then 'contracts' else o.term end
join lexicon_decks nd on nd.id = n.deck_id and nd.slug = 'business-english-cwiczenia'
on conflict (user_id, entry_id) do nothing;
`

writeFileSync(
  join(DIR, '04_business_exercises.sql'),
  `-- Wygenerowane przez scripts/build-lexicon-seed.mjs — nie edytuj ręcznie.
-- Talia „Business English: słówka z ćwiczeń” (${exercises.length} haseł).
-- Źródło: lexicon/business-english-source.txt. Idempotentny.
begin;

insert into lexicon_decks (slug, title, description, kind, source_name, source_url, order_index)
values ('business-english-cwiczenia', 'Business English: słówka z ćwiczeń',
  'Vocabulary i Word Bank z działów 5–7', 'word', 'Podręcznik Business English — działy 5, 6, 7', '', 6)
on conflict (slug) do nothing;

update lexicon_entries set rank = rank + 100000
where deck_id = (select id from lexicon_decks where slug = 'business-english-cwiczenia');

insert into lexicon_entries (deck_id, rank, term, alternatives, translation_pl, example, example_pl, enriched_at)
select d.id, v.rank, v.term, v.alternatives, v.translation_pl, v.example, v.example_pl, now()
from lexicon_decks d
cross join (values
${exercises.map((r) => `  (${r.rank}, ${q(r.term)}, ${r.alternatives.length ? `array[${r.alternatives.map(q).join(', ')}]::text[]` : `array[]::text[]`}, ${q(r.pl)}, ${q(r.ex)}, ${q(r.exPl)})`).join(',\n')}
) as v(rank, term, alternatives, translation_pl, example, example_pl)
where d.slug = 'business-english-cwiczenia'
on conflict (deck_id, term) do update
  set rank = excluded.rank,
      alternatives = excluded.alternatives,
      translation_pl = excluded.translation_pl,
      example = excluded.example,
      example_pl = excluded.example_pl;

${['lexicon_progress', 'lexicon_spelling_progress', 'lexicon_recall_progress'].map(copy).join('\n')}
commit;
`
)
console.log(`✓ Business English — słówka z ćwiczeń: ${exercises.length} haseł`)

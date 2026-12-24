# Phoenix — platforma mini-aplikacji

**Phoenix** to jedna aplikacja-powłoka (super-app), w której mieszkają mini-aplikacje —
każda pod własną przestrzenią tras, ze wspólnym logowaniem, profilem i motywem. Ekran
główny (`/`) to launcher z kafelkami zainstalowanych aplikacji podzielonymi na sekcje
(Nauka / Narzędzia / Wiara); użytkownik wybiera swoje aplikacje na `/aplikacje`.
Rejestr aplikacji: `lib/phoenix/apps.ts` — dodanie nowej mini-aplikacji to jeden wpis
tam + trasy pod `app/(main)/<id>/`.

Pierwsza mini-aplikacja to **Linguo** (`/jezyki`) — nauka języków po polsku
(angielski, hiszpański, rosyjski): fiszki i trener słówek, gramatyka z interaktywnymi
lekcjami, czytanie i pisanie oceniane przez AI, tłumaczenie piosenek, słuchanie z lukami
(YouTube), gra „łączenie tłumaczeń", prace domowe z panelem admina, kalendarz i streaki,
a dla rosyjskiego — wprowadzenie do cyrylicy i ekranowa klawiatura.

**Rozmowa** (`/jezyki/nauka/rozmowa`) to głosowa rozmowa z AI, tura po turze: dotykasz mikrofonu, mówisz,
dotykasz ponownie. Nagranie (MediaRecorder) leci do `POST /api/conversation/turn`, gdzie **Whisper na Groq**
(`whisper-large-v3-turbo`, `lib/ai.ts → transcribeAudio`) zamienia je na tekst — język zostawiony na
autodetekcję, bo uczeń miesza polski z angielskim w jednym zdaniu — a ten sam model co reszta AI
(`lib/conversation/turn.ts`) odpowiada krótko w języku nauki, polskie wskazówki dokłada w osobnych segmentach
(`lang: "pl"`) i zwraca 0–2 poprawki błędów (prompt zabrania wymyślania błędów na siłę). AI odwołuje się do
bieżącego etapu Ścieżki nauki (tytuł, gramatyka, ok. 14 słówek z kategorii) albo prowadzi scenkę (restauracja,
podróż, rozmowa o pracę). Odpowiedź czytana jest **głosem systemowym urządzenia** (Web Speech API, osobny głos
dla języka nauki i polskiego; gdy urządzenie nie ma głosu danego języka, ta część jest tylko tekstem), a
mikrofon można zastąpić pisaniem. Ocenia **tekst, nie wymowę** — wymowy z transkrypcji nie da się ocenić.
Rozmowa nie jest zapisywana w bazie (bez migracji); na koniec jeden wpis aktywności `speaking`
(`finishConversation`) i podsumowanie poprawek. Koszt: jedna transkrypcja + jedno wywołanie modelu na turę.
Silnik głosu jest wymienny (STT w `lib/ai.ts`, TTS w `components/conversation/use-speech.ts`) — np. pod
Gemini TTS/Live API, które wymagają osobnego klucza z AI Studio (subskrypcja Gemini Plus go nie daje).
Czysta logika (walidacja odpowiedzi, dzielenie na wypowiedzi, wybór głosu/formatu, filtr „ciszy" Whispera):
`lib/conversation/core.ts`.

**Menu „Fiszki"** (`/jezyki/fiszki`) to jedyne wejście do ćwiczeń słówek w Linguo: najpierw wybierasz
**materiał**, potem **tryb**. Materiały: talie leksykonu (EF, czasowniki frazowe, „Business English" — tylko
angielski) i „Słownictwo wg poziomu" (A1–B2, wszystkie języki). Tryby w dwóch grupach: *z powtórkami*
(Znaczenia = Codzienne, Pisownia, Trening fiszek — własny postęp każdego) i *swobodne* (Fiszki, Trener
znaczeń, Łączenie). Na talii leksykonu działa wszystkie sześć; tryby swobodne biorą tylko hasła z gotowym
tłumaczeniem (`lib/fiszki/adapt.ts` przerabia hasło leksykonu na `VocabularyWord`, żeby stare trenery
działały bez przepisywania) i **nie zapisują postępu**, więc nie psują harmonogramu powtórek. Słownictwo wg
poziomu obsługuje trzy tryby swobodne (te same strony i ten sam postęp co w Ścieżce nauki). Tryb
niedostępny jest wygaszony z powodem, zamiast zniknąć. Logika menu: `lib/fiszki/modes.ts`,
`mode-state.ts` (czyste, z testami); strony: `app/(main)/jezyki/fiszki/…`. Dawne huby
`/jezyki/nauka/codzienne|pisownia|trening-fiszki` przekierowują do menu, a same sesje
(`…/sesja/[deckSlug]`) działają pod starymi adresami.

**Codzienne** (`/jezyki/nauka/codzienne`) to moduł Linguo do codziennej nauki angielskiego z dwóch list
częstości: 3000 najczęstszych słów (EF) i 146 czasowników frazowych (UMN CCAPS). Sesja to powtórki
na pudełkach Leitnera plus 10 nowych haseł w kolejności listy. Źródła są samymi hasłami, więc polskie
tłumaczenie, przykład i wskazówkę dopisuje AI (`lib/lexicon/enrich.ts`) przy pierwszym użyciu hasła
i zapisuje w bazie. Schemat: `0032_lexicon.sql`, `0033_lexicon_definitions.sql`; dane:
`supabase/seed/lexicon/` (surowe listy `.txt` + `node scripts/build-lexicon-seed.mjs` generuje SQL).
Talia **„Business English: jednostki 5–7"** (62 hasła: Sales Forecasts, Controlling Operations, Business
Relationships) pochodzi ze zdjęć stron podręcznika — `supabase/seed/lexicon/business-english-source.txt`
(`hasło | warianty | tłumaczenie | przykład EN | przykład PL`) → `03_business_english.sql` tym samym skryptem.
Ma gotowe tłumaczenia i przykłady (bez AI), więc od razu działa we wszystkich trzech trybach: Codzienne,
Pisownia i Trening fiszek. Wgranie: `node scripts/db.mjs sql supabase/seed/lexicon/03_business_english.sql`
(idempotentne; wymaga migracji `0037`).
W Maturze dwa działy: „100 najważniejszych słówek" (`supabase/seed/matura/18_vocab_top100.sql`) i „Phrasal verbs" (41 haseł z przykładami, `19_vocab_phrasal_verbs.sql`, generowany z `phrasal-verbs-source.txt` tym samym skryptem).

**Pisownia** (`/jezyki/nauka/pisownia`) — tylko dla angielskiego: widzisz polskie znaczenie i słowo z
**jedną lub dwiema brakującymi literami** (`ma_tress`), wpisujesz brakujące litery. Nowe słowo ma jedną
lukę, od drugiego pudełka Leitnera — dwie. Błąd wraca za kilka kart, ale z INNYMI zasłoniętymi
literami, żeby nie zapamiętać maski zamiast pisowni. Maska (`lib/lexicon/spelling.ts`, czysta logika)
jest deterministyczna — zależy od hasła i ziarna, nie od `Math.random`, więc serwer i przeglądarka
budują tę samą zagadkę. Nie zasłania pierwszych liter wyrazów, słów funkcyjnych (`the`, `on`, `to`),
tekstu w nawiasach ani `sth`/`sb`; woli podwójne spółgłoski i skupiska samogłosek, bo na nich Polacy
się mylą. Postęp pisowni jest w **osobnej** tabeli (`lexicon_spelling_progress`, `0036`) od postępu
w znaczeniach — znać słowo to nie to samo co umieć je napisać. Ćwiczy tylko słowa, które mają już
polskie tłumaczenie, i nie woła AI.

Talia „Business English: słówka z tekstów” (`business-texts-source.txt` → `04_business_texts.sql`)
zbiera pogrubione i trudniejsze słowa z tych samych tekstów, z definicją po angielsku
(`definition_en`, widoczną na odwrocie fiszki).

**Trening fiszek** (`/jezyki/nauka/trening-fiszki`) — tylko dla angielskiego: widzisz **polskie** słowo i
**wpisujesz angielskie** (aktywne przypominanie, trudniejsze niż odwracanie fiszki). Przyjmuje hasło
główne i każdy wariant (`staircase` / `stairwell`, `pavement` / `sidewalk`), także oba naraz przez
ukośnik, bez względu na wielkość liter, dodatkowe spacje i rodzajnik na początku (`the garden`).
Literówka jest błędem, ale odpowiedź o jedną literę od poprawnej (także zamiana sąsiednich liter,
`cieling` → `ceiling`) jest nazwana „prawie — literówka"; „Nie wiem" odkrywa odpowiedź i liczy się
jako błąd. Logika porównania to czysty `lib/lexicon/recall.ts`. Warianty siedzą w
`lexicon_entries.alternatives` (`text[]`, `0037`); `term` zostaje hasłem głównym, na którym ćwiczy
Pisownia. Postęp ma własną tabelę (`lexicon_recall_progress`) — rozpoznać słowo, napisać je i
przypomnieć je sobie z polskiego to trzy osobne umiejętności z osobnym harmonogramem. Zapytania
Pisowni i Treningu współdzielą `lib/lexicon/skill-queries.ts`. Trening
ćwiczy każdą talię leksykonu, gdy jej słowa mają już tłumaczenie.

Gdy talia się wyczerpie (nowych słów brak, a powtórki dopiero za 1–2 dni — po poprawnej odpowiedzi
termin to 2 dni, nie „jutro"), sesja Pisowni i Treningu nie jest już pustym „wróć jutro", które
wyglądało na awarię. Pokazuje **prawdziwy termin najbliższej powtórki** (`lib/lexicon/next-due.ts`) i
przycisk **„Ćwicz dodatkowo"** (`?tryb=dodatkowo`): słowa już ćwiczone, najbliższe terminowi pierwsze,
bez nowych. Ćwiczenie dodatkowe **nie przesuwa harmonogramu** — poprawna odpowiedź nic nie zmienia
(inaczej dodatkowa powtórka przyspieszałaby pudełka Leitnera i słowo wróciłoby za późno), a błąd
liczy się normalnie. Lista talii też mówi „Na dziś gotowe", zanim klikniesz w pustą sesję.

**Czytanki: tłumaczenie słowa po dotknięciu** (`components/reading/word-translation.tsx`). Tekst jest pocięty
na słowa (`lib/reading/words.ts`: litery z polskimi znakami i cyrylicą, apostrofy i łączniki w środku
słowa, np. `don't`, `mother-in-law`). Dotknięcie słowa otwiera arkusz u dołu ekranu z **polskim
tłumaczeniem w kontekście zdania** (samo słowo bywa niejednoznaczne: `light`), formą podstawową
(`went` → `go`), częścią mowy, krótką uwagą oraz **dwoma przykładowymi zdaniami** z tym słowem
(podświetlonym) i ich polskim tłumaczeniem. Jeden stan i jeden arkusz obsługują artykuł oraz pytania;
ponowne dotknięcie zaznaczonego słowa albo Escape zamyka arkusz, a dotknięcie innego przełącza go od razu.
Przycisk głośnika czyta słowo przez Web Speech API. Słowa to `span role="button" tabIndex={-1}`: czytanka
ma kilkaset słów i tyle samo przystanków Tab zrobiłoby z formularza pod nią męczarnię.

*Dlaczego to jest trasa API, a nie akcja serwerowa* (`app/api/reading/translate/route.ts`): klient wysyła
akcje serwerowe po jednej i czeka na każdą, więc dotknięcie drugiego słowa przed wczytaniem pierwszego
stawało w kolejce — przy trzecim czekało się na dwa poprzednie, których wyniki i tak były ignorowane.
Trasa dostaje żądania równolegle, a klient je **przerywa** (`AbortController`) przy nowym dotknięciu
(`lib/reading/translate-client.ts`). Tłumaczenie i przykłady to **dwa osobne, równoległe żądania** z własnym
stanem: tłumaczenie (małe) pojawia się od razu, przykłady dochodzą chwilę później, awaria jednego nie
ukrywa drugiego, a „Ponów" ponawia tylko to, co zawiodło.

*Odporność na błędy przejściowe* (`lib/reading/translate-core.ts`, czysta logika). Model domyślny rozumuje,
a tokeny rozumowania liczą się do `max_completion_tokens`: przy ciasnym limicie odpowiedź bywała ucinana,
zanim model wywołał narzędzie, i helper rzucał „did not return a structured response" — raz tak, raz nie.
Limity są więc hojne, a błędy przejściowe (429, 5xx, zerwane połączenie, brak narzędzia, uszkodzony JSON,
przekroczony czas próby) są ponawiane do 3 razy po stronie serwera (próba ma limit 9 s, całość mieści się
w `maxDuration = 30`), a po stronie klienta dodatkowo do 3 prób z limitem 20 s. Błędy trwałe (401, 4xx)
nie są ponawiane. Odpowiedź niebędąca JSON-em (strona logowania, strona błędu bramki) jest rozpoznawana: wygasła
sesja daje czytelny komunikat, a 5xx z bramki jest ponawiane. Wyniki zostają w pamięci strony (to samo słowo w
tym samym zdaniu nie woła AI drugi raz). **Każde dotknięcie to teraz dwa małe wywołania AI** (Groq,
`GROQ_API_KEY`), a trasa wymaga zalogowania i waliduje wejście.

**Animacje w Linguo** to jeden system w `app/globals.css` (sekcja „Motion system"), a nie klasy dorzucane
ad hoc: `animate-page-in`, `animate-fade-up`, `animate-fade-in`, `animate-pop` (dobra odpowiedź, nagroda),
`animate-shake` (błąd), `animate-sheet-up`, `animate-shimmer` (szkielet ładowania), kaskada list przez
`motion-stagger` + `stagger(i)` z `lib/motion.ts` oraz `press` (reakcja na dotyk). Zasady: animujemy tylko
`opacity` i `transform`; wypełnienie `backwards`, a nie `both`, żeby po animacji element **nie zostawał z
`transform`** (stałby się blokiem zawierającym dla dzieci `position: fixed`, np. arkusza tłumaczenia);
`prefers-reduced-motion: reduce` wyłącza wszystko. `app/(main)/jezyki/layout.tsx` odtwarza wejście strony
przy każdej zmianie adresu (`components/layout/page-transition.tsx`, klucz po `pathname`, bo `template.tsx`
reaguje tylko na zmianę najbliższego segmentu). Klasa `.press` jest poza warstwami Tailwinda, więc wygrywa z
jego `transition-colors` — dlatego sama wymienia też kolory. Animowane są huby i listy (dashboard, Nauka, talie,
czytanki, prace domowe) oraz trenery: Pisownia, Trening fiszek, `VocabDrill` (wspólny z Maturą), trener
znaczeń, dopasowywanie, ćwiczenia z gramatyki i czytanka. Dolny pasek nawigacji (wspólny dla wszystkich
aplikacji) dostał reakcję na dotyk i płynne zaznaczenie ikony. Fiszki montują każdą kartę od nowa: wcześniej
po odpowiedzi karta obracała się z powrotem już z tłumaczeniem NASTĘPNEGO słowa.

Ekran końcowy Pisowni i Treningu liczy „za pierwszym razem" uczciwie: powtórki po błędzie nie
zwiększają mianownika, a powtórka po błędzie w Pisowni zasłania INNĄ literę niż poprzednio (o ile
słowo daje wybór) — samo losowe ziarno często wybierało to samo miejsce.

Trzecia mini-aplikacja to **Matura z języka** (`/matura`) — przygotowanie do matury z języka
obcego (CKE): **angielskiego albo hiszpańskiego**, poziom podstawowy lub rozszerzony (język
i poziom wybierasz na starcie, oba zmienialne w każdej chwili; przełączenie języka niczego nie
kasuje — postęp każdego języka czeka tam, gdzie go zostawiłeś). Jeden moduł obsługuje oba
języki, bo CKE ustala **ten sam format egzaminu dla wszystkich języków obcych nowożytnych** —
te same cztery części, te same 60/50 punktów, te same kryteria wypowiedzi pisemnej; różni się
wyłącznie treść (patrz `0020_matura_language.sql`). Struktura odzwierciedla realny egzamin: cztery części — rozumienie ze słuchu, rozumienie
tekstów pisanych, znajomość środków językowych, wypowiedź pisemna — każda z osobną wagą punktową
(edytowalne przybliżenie, nie oficjalny rozkład CKE) i szacowanym wynikiem na dashboardzie.
Wszystkie cztery działy działają już dziś, każdy z **biblioteką teorii** i bankiem zadań. Teoria to
75 lekcji (`matura_lessons`, patrz `0021_matura_theory.sql`) rozłożonych na oba języki, oba poziomy
i wszystkie cztery działy, pogrupowanych na gramatykę, słownictwo i strategię egzaminacyjną. Każda
ma własny adres, szacowany czas czytania i znacznik „przerobione". Kolejność lekcji nie jest
podręcznikowa, tylko podyktowana tym, na czym Polak realnie traci punkty: po hiszpańsku najpierw
ser/estar i por/para, po angielsku wybór czasu i przedimki. Lekcje **nie są ścianą tekstu** — poza
blokami wyjaśniającymi (tabela, oś czasu, formuła, porównanie) mają bloki ćwiczeniowe:
uzupełnianie luk z natychmiastowym sprawdzeniem, łączenie w pary, układanie zdania z rozsypanki,
tabele odmiany z ukrytymi formami, fiszki i banki zwrotów (`lib/grammar/lesson-blocks.ts`,
komponenty w `components/grammar/lesson/`). Na 543 bloki treści 168 to ćwiczenia.

Zadania są zorganizowane wokół **typów zadań CKE**, nie wokół ponumerowanej listy. Wcześniej dział
pokazywał „Zadanie 1..N" prosto z banku i każde z nich było jednorazowe — po czterech podejściach
dział nie miał już nic do zaoferowania. Egzamin tak nie działa: CKE nie sprawdza „zadania 3", tylko
niewielki, stały zestaw **typów** (słowotwórstwo, parafraza, odmiana czasownika, dobieranie, test
wyboru, tłumaczenie fragmentów, prawda/fałsz), które wracają w każdej sesji z inną treścią. Dział
listuje więc typy, każdy z **licznikiem wykonań** i średnią skutecznością, a wejście w typ wydaje
zadanie, którego jeszcze nie rozwiązywałeś. Kiedy zapas się kończy, kolejne dopisuje AI
(`lib/matura/task-stock.ts`, `lib/matura/generate-tasks.ts`) — w tle, przez `after()` z `next/server`,
więc czekasz na swoje zadanie, a nie na generator. Wyjątkiem jest **rozumienie ze słuchu**: te
zadania wiszą na prawdziwym nagraniu (`youtubeVideoId`), którego model nie wymyśli, więc ten typ
rotuje po kuratorowanym banku zamiast się dogenerowywać. Wypowiedź pisemna chodzi tak samo, tyle że
jej typem jest forma (`matura_writing_tasks.form_type`, `lib/matura/writing-stock.ts`) — a poziom
rozszerzony dostał przy okazji dwie brakujące formy tekstu argumentacyjnego: artykuł publicystyczny
i list formalny. Katalog typów wraz z briefami dla generatora: `lib/matura/task-types.ts`;
przypisanie typu do istniejących zadań: `0023_matura_task_types.sql` (funkcja
`matura_infer_task_type` plus trigger, żeby ponowne odpalenie seedów nie zgubiło klasyfikacji).

Osobno stoi **słownictwo** (`/matura/slownictwo`) — 938 haseł w 15 blokach tematycznych z zakresu
podstawy programowej, każde z tłumaczeniem, przykładowym zdaniem, jego tłumaczeniem i notatką o
tym, co w danym haśle jest pułapką (kolokacja, rodzaj, fałszywy przyjaciel, składnia typu
`gustar`). Słownictwo celowo NIE jest piątym działem, tylko osobnym wejściem, bo nie jest częścią
arkusza — zasila wszystkie cztery. Trenażer dobiera typ pytania do tego, jak dobrze znasz słowo:
najpierw rozpoznawanie (fiszka), od trzeciego powtórzenia produkcja (wpisujesz obce słowo z
polskiego). Powtórki chodzą na pudełkach Leitnera (`lib/matura/vocab-review.ts`) z osobną kolejką
„na dziś", bo banku tej wielkości nie da się powtarzać liniowo. **Znajomość środków językowych**: słowotwórstwo, wybór wielokrotny,
parafraza jednym wyrazem, parafraza ze słowem kluczowym — oceniane programistycznie (dokładne
dopasowanie znormalizowanej odpowiedzi, bez AI). **Rozumienie tekstów pisanych**: wybór
wielokrotny, dopasowanie nagłówków, prawda/fałsz, tekst z lukami zdaniowymi, dopasowanie pytań do
fragmentów tekstu — oryginalne teksty w stylu i typach zadań prawdziwych arkuszy CKE, oceniane tak
samo programistycznie. **Rozumienie ze słuchu**: prawdziwe, publicznie dostępne nagrania BBC
Learning English („6 Minute English") osadzone przez ten sam odtwarzacz YouTube co moduł słuchania
w Linguo — każde pytanie sprawdzone względem faktycznie pobranej transkrypcji nagrania (tą samą
biblioteką co `lib/listening/fetch-transcript.ts`), a nie zgadywane. **Wypowiedź pisemna**: lekcja
z pełnym rozkładem punktowym CKE (12 pkt podstawowa / 13 pkt rozszerzona, źródło: oficjalny
Informator o egzaminie maturalnym), przydatnymi zwrotami i jednym w pełni omówionym przykładem na
maksimum punktów per poziom, plus bank zadań (e-mail/wpis na blogu na podstawie — w tym prawdziwe
tematy z Informatora CKE; rozprawka za i przeciw na rozszerzonym — w tym prawdziwe tematy z matur
2023-2025) z własną, oryginalną wzorcową odpowiedzią odsłanianą po wysłaniu własnej pracy. Ocena
wypowiedzi pisemnej jest analityczna wg 4 kryteriów CKE (Groq, z twardo wymuszaną w kodzie zasadą
„gilotyny" długości tekstu — poniżej progu słów pozostałe kryteria są zerowane niezależnie od oceny
AI), nie jednym zbiorczym wynikiem. Panel administratora (`/matura/admin/import`, widoczny na
dashboardzie tylko dla `role = 'admin'`) pozwala wgrać dowolny arkusz maturalny z poprzednich lat
jako PDF (opcjonalnie razem z osobnym plikiem klucza odpowiedzi, co poprawia trafność odpowiedzi w
zadaniach zamkniętych) — AI wyodrębnia z niego zadania środków językowych, czytania i pisania
(zawsze `source: 'curated'` + `needsReview: true`, świadomie ostrożniejsze niż automatyczny
pipeline Matmy, bo nie da się algorytmicznie zweryfikować, że wgrany PDF to naprawdę niezmieniony
arkusz CKE — patrz `lib/matura/import-pdf.ts`). „Rozumienie ze słuchu" jest z tego importu świadomie
wykluczone: arkusz to sam tekst, bez nagrania, a CKE nawet nie drukuje transkrypcji zadań na
słuchanie. Schemat bazy (`supabase/migrations/0013_matura.sql`, `0014_matura_writing.sql`,
`0020_matura_language.sql`, `0021_matura_theory.sql`) jest już przygotowany na resztę docelowego
zakresu: symulacje egzaminu, plan nauki do dnia matury, przydzielanie ćwiczeń uczniom — czekają
na UI w kolejnych sesjach.

> **Uwaga historyczna.** Przez pewien czas w repo istniała druga, równoległa implementacja teorii
> i słownictwa dla matury (`matura_grammar_topics`, `matura_vocabulary_words`, trasy
> `/matura/nauka/gramatyka` i `/matura/nauka/slownictwo`), zbudowana w innej sesji. Została
> wycofana migracją `0022`, bo **nie miała wymiaru języka** — jej tabele nie mają kolumny
> `language`, a kolumna z hasłem nazywa się `word_en`. Skutek był taki, że uczeń, który wybrał
> hiszpański, i tak dostawał angielską teorię i angielskie słówka. Obecna wersja rozdziela treść
> językiem od pierwszego dnia.

**Algorytmy** (`/algorytmy`) — interaktywna nauka struktur danych i algorytmów. Dwanaście
działów ułożonych w **łańcuch zależności**, nie w taksonomię: złożoność jako pierwsza, bo w jej
języku opisuje się każdy kolejny dział; rekurencja przed drzewami, bo przechodzenie drzewa JEST
rekurencją; sortowanie przed kopcami, bo kopiec odpowiada na pytanie „skoro sortowanie daje
n log n, czy da się wyciągnąć minimum taniej?". Uzasadnienie kolejności siedzi
w `lib/algorytmy/topics.ts`.

Lekcje nie są ścianą tekstu o algorytmach — pokazują je w działaniu. Bloki interaktywne
(`lib/algorytmy/lesson-blocks.ts`) **uruchamiają prawdziwy algorytm** na zapisanych danych
i zapisują każdą klatkę: sortowanie bąbelkowe, przez wstawianie, przez wybór, przez scalanie
i szybkie z podświetlonymi porównaniami i zamianami; BFS i DFS na grafie SVG; wyszukiwanie
binarne z odrzucanymi połówkami; stos i kolejka odtwarzające tę samą listę operacji obok siebie;
wykres rzędów wzrostu. To celowe: animacja pisana ręcznie może po cichu rozminąć się
z algorytmem, który rzekomo pokazuje, a tutaj ciąg klatek JEST śladem wykonania, więc obrazek
nie może skłamać. Reszta bloków to definicje, tabele złożoności, kod, porównania i quizy
sprawdzające zrozumienie w trakcie czytania (bez punktów — od oceniania są zadania).

Zadania działają tak samo jak w Maturze i Geografii: dział listuje **typy zadań** (złożoność,
wynik kodu, krok algorytmu, dobór struktury, pojęcia, analiza błędu) z licznikiem wykonań
i skutecznością, a wejście w typ wydaje zadanie, którego jeszcze nie rozwiązywałeś —
`lib/algorytmy/exercise-stock.ts` dogenerowuje kolejne, gdy zapas się kończy. Wszystkie zadania
są jednokrotnego wyboru, świadomie: odpowiedź otwartą o algorytmie oceniałby model, a jego
werdyktu nikt nie umie sprawdzić. Teoria pisana jest jako JSON w `supabase/seed/algorytmy/
lessons/*.json` i walidowana przez `node scripts/algorytmy-build-lessons.mjs`, który odmawia
wygenerowania SQL-a m.in. dla nieposortowanej tablicy w bloku wyszukiwania binarnego (algorytm
pokazałby wtedy poprawne kroki prowadzące do złej odpowiedzi) i dla krawędzi wskazującej
nieistniejący wierzchołek.

**Gitara** (`/gitara`) — nauka gry na gitarze od zera: akordy, nuty i rytm, system CAGED,
techniki gry, biblioteka akordów i piosenek, metronom i stroik. Pięć działów w kolejności
zależności, nie w taksonomię — postawa i strojenie jako pierwszy dział, bo nic innego nie da
się ćwiczyć na rozstrojonej gitarze; pierwsze akordy przed nutami i rytmem, bo to one
utrzymują motywację początkującego; CAGED dopiero po obu, bo jest dosłownie tymi samymi
pięcioma kształtami akordów przesuwanymi po gryfie poznanym w dziale o nutach. Uzasadnienie
kolejności w `lib/gitara/topics.ts`.

Bloki interaktywne (`lib/gitara/lesson-blocks.ts`) liczą prawdziwą teorię muzyki
(`lib/gitara/theory.ts`), nie rysują statycznych obrazków: diagram akordu i przebieg
progresji odtwarzane prawdziwym syntezatorem strun (Karplus-Strong przez Web Audio API, bez
próbek audio), pięć kształtów CAGED wyprowadzonych transpozycją prawdziwych otwartych
akordów C-A-G-E-D (z jednym efektem ubocznym wartym uwagi: kształty G i E dla tego samego
akordu wychodzą na tym samym progu struny basowej, bo dzielą tę samą strunę root — dlatego
G jest w praktyce rzadziej grywany, co wynika z matematyki transpozycji, nie jest arbitralną
notatką), klikalny gryf („znajdź wszystkie C") i wartości rytmiczne wystukiwane w
rzeczywistym tempie. Poprawność muzyczna całej biblioteki (nuty każdego akordu, dźwięk
każdego pola gryfu, root każdego kształtu CAGED) jest zweryfikowana programowo przy
tworzeniu danych startowych, nie tylko oceniona „na oko".

Aplikacja świadomie nie ma banku zadań w stylu Algorytmów czy Matury: każde pytanie, jakie
da się zadać o gryfie czy akordzie („jaka to nuta", „jaki to akord"), da się wygenerować i
ocenić deterministycznie z `lib/gitara/theory.ts` — nie ma tu żadnej ukrytej odpowiedzi
wartej chronienia po stronie serwera, więc ćwiczenia (np. blok `fretboard-explorer`)
generują się i oceniają w przeglądarce, a `gtr_drill_attempts` zapisuje wyłącznie wynik.
Biblioteka akordów (`/gitara/akordy`) i piosenek (`/gitara/piosenki`) to osobne, przeglądalne
zasoby poza lekcjami; import śpiewnika z PDF-a (`app/api/gitara/import-songbook/route.ts`)
działa jak w Scholi — AI dzieli plik na piosenki w formacie ChordPro, człowiek poprawia
przed zapisem, dopiero wtedy trafiają do bazy. Startowa biblioteka piosenek to wyłącznie
utwory tradycyjne/ludowe bez ustalonego autorstwa („Wlazł kotek na płotek", „Sto lat",
„Cicha noc", „Płonie ognisko") — świadomie, bo spec wymaga zgody na rozpowszechnianie
tabulatur, a tej zgody nie da się zweryfikować automatycznie dla dowolnej współczesnej
piosenki. `/gitara/cwicz` to metronom (harmonogram z wyprzedzeniem, ta sama technika co w
prawdziwych aplikacjach audio, żeby tempo nie driftowało pod jitterem JS-owej pętli zdarzeń)
i stroik chromatyczny z detekcją wysokości dźwięku przez mikrofon (autokorelacja, Web Audio
API) — z jawną obsługą braku dostępu do mikrofonu, zgodnie ze specem („alternatywna ścieżka
bez analizy dźwięku"). Schemat: `supabase/migrations/0025_gitara.sql`, treść startowa:
`supabase/seed/gitara/*.sql`.

**Habit Tracking** (`/habits`) — nawyki × 7 dni: widzisz dziś i 6 kolejnych dni (dni z przyszłości są
wyszarzone i nie da się ich odhaczyć), nad tabelą są kwadraciki wszystkich tygodni (jak wkład na GitHubie, kolor = % zrobionych nawyków); kliknięcie rozwija wybrany tydzień, strzałki przechodzą tydzień obok tygodnia.
Bez celów tygodniowych — liczy się każdy dzień. Obok tabeli: wskaźnik regularności (odhaczone pola
w dniach do dziś) i wykres liniowy „% nawyków dziennie". Schemat: `0042_habits.sql` (`habits`,
`habit_checks`, jeden wiersz = odhaczony dzień), logika w czystym `lib/habits/stats.ts`.

*Odhaczanie z pulpitu macOS (Skróty + widget).* Schemat: `0046_habit_api_tokens.sql` (w bazie tylko
hash tokenu). W `/habits` na dole karta „Skrót macOS / API" → **Wygeneruj token** (pokazywany raz;
„Odnów" unieważnia stary). Endpoint `/api/habits` nie wymaga sesji, tylko nagłówka
`Authorization: Bearer <token>` (zły/brak tokenu → `401`):

- `GET /api/habits` — lista nawyków z polem `checked` dla dziś (opcjonalnie `?date=YYYY-MM-DD`),
- `POST /api/habits` — JSON `{"habit": "Bieganie"}` (nazwa bez rozróżniania wielkości liter,
  dopuszczalna część nazwy, albo `"habit_id"`), opcjonalnie `"date": "YYYY-MM-DD"` (domyślnie dziś,
  Europe/Warsaw) i `"checked": false` żeby odznaczyć. Idempotentne: ustawia stan, nie przełącza.

```bash
curl -X POST https://TWOJA-DOMENA/api/habits \
  -H "Authorization: Bearer hab_TWOJ_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"habit": "Bieganie"}'
```

Skrót w aplikacji **Skróty**: nowy skrót → akcja **Pobierz zawartość URL** → URL
`https://TWOJA-DOMENA/api/habits`, **Metoda: POST**, nagłówki: `Authorization` =
`Bearer hab_TWOJ_TOKEN`, `Content-Type` = `application/json`, **Treść żądania: JSON** z polem
`habit` (tekst = nazwa nawyku). Zapisz skrót, a potem (macOS Sonoma lub nowszy) otwórz Centrum
powiadomień → **Edytuj widżety** → **Skróty** i dodaj widżet z tym skrótem na pulpit; kliknięcie
odhacza nawyk na dziś. Jeden skrót = jeden nawyk, więc dla kilku nawyków zduplikuj skrót i zmień nazwę.

**Projekty** (`/projekty`) — własne projekty z hobby (naprawa magnetofonu, nauka piosenki...).
Projekt ma status (pomysł / w trakcie / wstrzymany / ukończony), opis „co dokładnie chcę zrobić",
**kroki** (z odhaczonych kroków liczy się pasek postępu), listę **czego potrzebuję** (części,
narzędzia; odhaczasz „mam") i **dziennik sesji** (data + co robiłeś). Schemat: `0044_projekty.sql`
(`projects`, `project_items` z `kind` step/need, `project_sessions`), akcje w `lib/projekty/actions.ts`.

**Trading** (`/trading`) — nauka tradingu na ropie Brent (OIL CFD, XTB) na bazie własnych sesji
nauki i dziennika transakcji. Lekcje, **przykłady** (scenariusze „co robisz?" z wyjaśnieniem każdej
opcji), quiz, kalkulator pozycji (ryzyko, relacja TP:SL, max wolumen) i lista kontrolna przed wejściem.
Treść w `lib/trading/content.ts`, matematyka w `lib/trading/calc.ts`. Bez bazy: postępy w
`localStorage` (`lib/trading/use-local-state.ts`). Materiał edukacyjny, nie porada inwestycyjna.

**Mind Math** (`/mindmath`) — rachunek w głowie. **Techniki** (`/mindmath/techniki`): mnożenie przez 11,
kwadraty liczb na 5, metoda braków przy liczbach bliskich 100 i „pionowo i na krzyż" (sutry
wedyjskie), różnica kwadratów, ×5/25/125, ×9/99, tabliczka 6–9 na palcach, dopełnianie do 10 w stylu
abakusa (suanpan/soroban) i sprawdzanie przez 9 — każda z krokami i przykładem. **Trening**
(`/mindmath/trening`): seria 10/20/30 zadań na czas, 3 poziomy, tryb na każdą technikę + mieszanka.
Generatory to czysty `lib/mindmath/problems.ts` (losowanie dopiero po „Start", nie w renderze),
treść lekcji w `lib/mindmath/techniques.ts`. Wynik każdej sesji ląduje w `mindmath_sessions`
(`0045_mindmath.sql`); na stronie głównej aplikacji są rekordy (najszybsza seria bez błędu) i historia.

> ⚠️ Migracja `0015` w numeracji jest zajęta przez inną, niepowiązaną funkcję („geografia")
> wdrożoną równolegle na tej samej bazie deweloperskiej z innej sesji/worktree — dlatego migracja
> teorii Matury nosi numer `0016`, nie `0015`. Przed dodaniem kolejnej migracji sprawdź
> `npm run db status`, żeby uniknąć podobnej kolizji numeracji.

**Schola** (`/schola`) jest inna niż powyższe — to NIE jest mini-aplikacja Phoenixa (nie ma
wpisu w `lib/phoenix/apps.ts`, nie pojawia się na `/aplikacje` ani na launcherze `/`). To
w pełni osobny realm dla scholi kościelnej: własna rejestracja/logowanie (`/schola/logowanie`,
`/schola/rejestracja`), własna powłoka bez dolnej nawigacji Phoenixa — użytkownicy Scholi
nigdy nie widzą reszty Phoenixa. Mimo to działa w tym samym wdrożeniu Next.js i tym samym
projekcie Supabase (dla prostoty hostingu), z osobną tabelą członkostwa `schola_members`
(niezależną od `profiles`) i politykami RLS opartymi o `is_schola_member()` zamiast
własności wiersza — każdy zalogowany członek scholi może edytować każdą pieśń i każdy plan.
Funkcje: śpiewnik (tytuł, tekst z akordami w formacie ChordPro, tagi liturgiczne, linki do
nagrań/nut), planowanie Mszy (uporządkowana lista pieśni z notatkami typu „2x refren, 1x
zwrotka"), import całego śpiewnika z PDF-a (AI dzieli plik na pojedyncze pieśni) oraz import
pojedynczej pieśni ze zdjęcia nut/tekstu z akordami — oba z obowiązkowym ekranem korekty
przed zapisem. Zob. `supabase/migrations/0009_schola.sql`
i `lib/schola/*` po szczegóły; osoba z istniejącym kontem Phoenixa, która chce dołączyć do
Scholi, loguje się tym samym e-mailem na `/schola/logowanie` (patrz komentarz „Sharp edges”
w planie implementacji, jeśli szukasz uzasadnienia tej decyzji).

**ZUSia** (`/zusia`) to mini-aplikacja do przygotowania do Olimpiady „Warto wiedzieć więcej
o ubezpieczeniach społecznych" (ZUS). Materiał pochodzi ze zdjęć podręcznika „Lekcje z ZUS 2026/2027"
(OCR przez macOS Vision), PDF-a „Materiał dodatkowy 2025/26", PDF-a „Składki przedsiębiorców w 2026"
i testu I etapu z 2017 r. Treść jest statyczna w `lib/zusia/` (bez migracji): `theory.ts` (6 działów:
lekcje 1–4, materiały dodatkowe, składki 2026), `questions.ts` (zadania jednokrotnego/wielokrotnego
wyboru, prawda/fałsz i otwarte), `flashcards.ts`, `crosswords.ts` (siatkę układa deterministycznie
`crossword-layout.ts`), `mindmaps.ts`. Tryby: **Teoria**, **Trening** (natychmiastowa odpowiedź,
powtórka błędów), **Test – wszystkie zadania** (tryb egzaminu z limitem czasu i wynikiem), **Fiszki**,
**Krzyżówki**, **Mapy myśli** (z trybem „z pamięci") i **Zadania AI** (`ai-actions.ts`: Groq generuje
nowe pytania i przypadki wyłącznie z teorii działu oraz ocenia odpowiedzi otwarte; wymaga
`GROQ_API_KEY`). Postępy (statystyki pytań, poziomy fiszek, krzyżówki, wyniki testów) czyta UI z
`localStorage` (`lib/zusia/use-local-state.ts`), a `ZusiaSync` zapisuje je na koncie (tabela
`zusia_progress`, `0038`, jeden wiersz jsonb na użytkownika; akcje w `lib/zusia/progress-actions.ts`).
Przy pierwszym wczytaniu urządzenie scala kopię z konta z lokalną (`lib/zusia/progress.ts`: większe
liczniki, wyższe poziomy fiszek, suma wyników), potem każda zmiana jest zapisywana z opóźnieniem. **Test z materiałów dodatkowych** (`/zusia/test-dodatkowy`) to arkusz „Lekcje z ZUS | Arkusz 2026" przepisany ze
zdjęć wydruku (`lib/zusia/arkusz.ts`): 60 zadań jednokrotnego wyboru z kluczem odpowiedzi ze zdjęcia
klucza, w trybie egzaminu (limit czasu, wynik, analiza błędów, historia podejść). To **osobny bank**,
nie część `QUESTIONS`, więc nie zmienia liczby zadań w Treningu i w „Test – wszystkie zadania".
Domyślnie zadania i odpowiedzi zostają w kolejności z wydruku (litery A–D jak na papierze); losowanie
można włączyć. Test **nie zapisuje statystyk pytań** (`QuizRunner` ma prop `recordStats`), bo ekran
główny liczy „zadania X/N" po kluczach tych statystyk i obce identyfikatory zawyżyłyby X ponad N; wynik
trafia do zwykłej historii testów. Arkusz powtarza kilka zadań w tej samej treści (5 = 51, 6 = 52, 7 = 53,
11 = 54, 17 = 55) i tak je zostawiono. Fragmenty zadań 11, 12, 13 i 50 były na zdjęciach nieostre i
uzupełniono je z kontekstu. Arkusz ma tylko klucz, bez uzasadnień, więc komentarz po odpowiedzi to
„zgodnie z kluczem arkusza (zadanie N: X)".

Podręcznik nie ma klucza
odpowiedzi – klucze do ćwiczeń z podręcznika (test z lekcji 2, prawda/fałsz z lekcji 3, zadania 1–4)
wyprowadzono z treści lekcji; pytania z testu 2017 zaktualizowano do przepisów 2026.

**Matura BiZ** (`/biznes`) to mini-aplikacja do matury rozszerzonej z biznesu i zarządzania, zbudowana
na silniku ZUSia (te same tryby i ten sam zapis postępów). Treść pochodzi z trzech źródeł:
- **Baza wiedzy** maturabiz.pl/wiedza (42 artykuły, 6 działów) → `lib/biznes/content/wiedza.json`,
  zamieniana w `theory.ts` na sekcje teorii i w `mindmaps.ts` na mapy myśli (nagłówki → gałęzie,
  wytłuszczone pojęcia → liście).
- **Słownik pojęć** (187 haseł) → `content/slownik.json`; z niego `glossary.ts` buduje **fiszki**,
  **pytania** do Treningu i Testu (`questions.ts`: „które pojęcie opisuje definicja” i „co oznacza
  pojęcie”, rozpraszacze z tego samego działu wybierane deterministycznie) oraz **krzyżówki**
  (`crosswords.ts`; działy 1 i 5 mają za mało krótkich haseł, więc bez krzyżówek).
- **Arkusze** (arkusz pokazowy CKE, Informator CKE, 4 arkusze autorskie) → `content/arkusze.json`,
  generowany z PDF-ów przez `node scripts/build-biznes-sheets.mjs [katalog]`. PDF-y nie mają klucza
  odpowiedzi, a wykresy i rysunki nie trafiają do tekstu, więc `/biznes/arkusze/<slug>` linkuje
  do oryginału, a odpowiedzi ocenia AI (`gradeSheetTask`) na podstawie najtrafniejszych artykułów
  bazy wiedzy; punkty można zawsze ustawić ręcznie. Wynik trafia do historii testów.
Postępy: `localStorage` + tabela `biznes_progress` (`0039`). Zadania AI wymagają `GROQ_API_KEY`.
Dane z maturabiz.pl pobrano jednorazowo (z przeglądarki, bo powłoka nie ma sieci); odświeżenie
wymaga ponownego pobrania JSON-ów. Arkusze mają nieoficjalną ocenę AI, nie klucz CKE.

## Spis treści

- [Stack technologiczny](#stack-technologiczny)
- [Funkcje](#funkcje)
- [Uruchomienie lokalne](#uruchomienie-lokalne)
- [Konfiguracja Supabase](#konfiguracja-supabase)
- [Zmienne środowiskowe](#zmienne-środowiskowe)
- [Konto administratora](#konto-administratora)
- [Testy end-to-end](#testy-end-to-end)
- [Struktura projektu](#struktura-projektu)
- [Deploy na Vercel](#deploy-na-vercel)

## Stack technologiczny

- **Next.js 16** (App Router, Turbopack) + **TypeScript**
- **Tailwind CSS v4** — projekt mobile-first, dolna nawigacja jak w aplikacji mobilnej
- **Supabase** — Postgres, autentykacja e-mail/hasło, Row Level Security
- **Groq API** (Llama 3.3) — generowanie i ocenianie treści, wyłącznie po stronie serwera, darmowy tier
- **youtube-transcript** — pobieranie transkrypcji filmów YouTube do modułu słuchania

> Next.js 16 zmienił konwencję `middleware.ts` na `proxy.ts` (patrz `proxy.ts` w katalogu
> głównym) — jeśli coś aktualizujesz w oparciu o starsze przykłady z internetu, uwzględnij tę zmianę.

## Funkcje

1. **Wybór języka** — aplikacja uczy **angielskiego, hiszpańskiego lub rosyjskiego** (dla osób
   mówiących po polsku). Język wybierasz przy zakładaniu konta i możesz go zmienić w profilu —
   wszystkie treści (słówka, gramatyka, teksty, piosenki) przełączają się na wybrany język.
2. **Autentykacja i profil** — rejestracja/logowanie e-mail+hasło, wybór języka i poziomu (A1-B2)
   zaraz po rejestracji, zmiana w profilu, tryb jasny/ciemny.
3. **Ścieżka nauki** — mapa etapów per poziom (kategoria słówek + powiązany temat gramatyczny na
   etap); kolejny etap odblokowuje się po opanowaniu 80% słówek z bieżącej kategorii. Admin widzi
   na jakim etapie jest każdy uczeń i może jednym kliknięciem zadać temu uczniowi pracę domową
   z zaległej kategorii.
4. **Słówka** — fiszki z animacją obrotu i prostym algorytmem powtórek + trener znaczeń;
   oba tryby wspierają ćwiczenie pojedynczej kategorii (np. z poziomu ścieżki nauki).
5. **Łączenie tłumaczeń** — gra: łączysz słowo w języku obcym z jego polskim tłumaczeniem
   (rysowana linia). Można z niej zadać pracę domową.
6. **Gramatyka** — tematy per poziom z wyjaśnieniami po polsku, ćwiczenia (luki, wybór,
   przekształcenia zdań oceniane przez AI).
7. **Czytanie** — AI generuje krótkie artykuły w wybranym języku, dopasowane do poziomu i tematu,
   zadaje pytania (ABCD + otwarte), ocenia odpowiedzi otwarte. **Dotknij dowolnego słowa** (w artykule
   i w pytaniach), żeby zobaczyć jego polskie tłumaczenie w arkuszu u dołu ekranu — patrz niżej.
8. **Pisanie** — krótkie formy (bez esejów) z losowym, konkretnym poleceniem od AI, ocena
   poprawności/słownictwa, poprawiona wersja tekstu, mini-dialog pogłębiający. Nad polem pisania
   jest składana karta **„Przydatne słówka"** (6–8 słów i 3–4 zwroty do tematu polecenia, z polskim
   znaczeniem; użyte w tekście odhaczają się same). Pobiera ją trasa `POST /api/writing/hints`
   (jedno wywołanie AI przy otwarciu zadania, cache w przeglądarce, ponowienia jak w tłumaczeniu
   czytanek). Ocena może dołożyć **opcjonalne „Da się jeszcze ładniej"** — najwyżej 3 propozycje dla
   fragmentów, które są poprawne, ale da się je powiedzieć naturalniej; prompt wprost każe nie
   proponować niczego na siłę, więc dla dobrego tekstu lista jest pusta. Propozycji nie zapisujemy
   w bazie (bez migracji), więc po ponownym otwarciu pracy ich nie ma.
9. **Piosenki** — wklejasz tekst piosenki, tłumaczysz linijka po linijce (AI akceptuje sensowne
   warianty); tryb „Słówka" pozwala dotknąć dowolnego słowa, by zobaczyć jego znaczenie w kontekście.
10. **Słuchanie** — wklejasz link do YouTube, aplikacja pobiera transkrypcję i tworzy ćwiczenie
    z lukami; kliknięcie luki przewija film do właściwego momentu.
11. **Prace domowe** — admin tworzy zadania (9 typów) dla całego poziomu **lub konkretnego ucznia**,
    może edytować ich treść, a każde zadanie ma jasny opis wymagań; postęp liczy się automatycznie.
12. **Kalendarz i streaki** — kalendarz miesięczny z oznaczonymi dniami aktywności, aktualny
    streak i rekord, zbiorcze statystyki.

## Uruchomienie lokalne

Wymagania: Node.js 20.9+ (zalecane 22+), konto Supabase, klucz API Groq (do funkcji AI, darmowy).

```bash
npm install
cp .env.example .env.local   # uzupełnij wartości — patrz niżej
npm run dev
```

Aplikacja wystartuje na [http://localhost:3000](http://localhost:3000).

## Konfiguracja Supabase

1. Utwórz nowy projekt na [supabase.com](https://supabase.com).
2. W **SQL Editor** uruchom po kolei zawartość plików z katalogu `supabase/`
   (albo z terminala — patrz [Wgrywanie migracji z terminala](#wgrywanie-migracji-z-terminala)):

   **Migracje (schemat):**
   1. `supabase/migrations/0001_init.sql` — schemat bazy (tabele, enumy, RLS, funkcje).
   2. `supabase/migrations/0002_learning_path.sql` — tabela ścieżki nauki (etapy per poziom).
   3. `supabase/migrations/0003_multilang_homework_matching.sql` — wielojęzyczność (kolumna
      `language` + `profiles.target_language`), prace domowe per-uczeń, gra „łączenie tłumaczeń",
      polityki RLS admin-read (dzięki nim admin widzi postęp uczniów).
   4. `supabase/migrations/0004_writing_tasks_insert_own.sql` — polityka RLS pozwalająca
      uczniom generować zadania pisemne.
   5. `supabase/migrations/0005_phoenix_installed_apps.sql` — kolumna `installed_apps`
      (aplikacje widoczne na launcherze Phoenixa).
   6. `supabase/migrations/0006_prompt_forge.sql` — tabela `prompt_sessions` (Kuźnia:
      sesje kreatora promptów).
   7. `supabase/migrations/0007_matma.sql` — schemat Matmy (matura rozszerzona z matematyki):
      działy, lekcje, bank zadań, próby, egzaminy próbne, postęp per dział, ścieżka nauki,
      migawki postępu, plan nauki, przypisane ćwiczenia; tworzy też prywatny bucket Storage
      `math-attempts` na zdjęcia brudnopisu.
   8. `supabase/migrations/0008_paragony_budzet_etf.sql` — schemat Paragonów: konta,
      kategorie budżetowe, paragony + pozycje, transakcje (uznanie/obciążenie/transfer),
      rachunki cykliczne, cele oszczędnościowe, budżet miesięczny, portfel ETF (holdingi,
      transakcje kupna/sprzedaży, dywidendy) oraz globalny cache cen `etf_price_history`
      (bez RLS per-user — patrz komentarz w migracji); tworzy też prywatny bucket Storage
      `paragony-receipts` na zdjęcia paragonów.
   9. `supabase/migrations/0009_schola.sql` — schemat Scholi (osobny realm, patrz wyżej):
      `schola_members` (osobne członkostwo, niezależne od `profiles`), `schola_songs`
      (śpiewnik), `schola_mass_plans` + `schola_mass_plan_items` (planowanie Mszy); RLS
      oparta o funkcję `is_schola_member()`, nie o własność wiersza — brak bucketu Storage
      (import PDF/zdjęcia jest przetwarzany tymczasowo, nic nie jest trwale zapisywane).
   10. `supabase/migrations/0013_matura.sql` — schemat Matury Angielski: cztery części
      egzaminu per poziom (`matura_sections`), lekcje, bank zadań, próby, symulacje
      egzaminu, postęp per część, migawki postępu, plan nauki, przydzielone ćwiczenia
      i wybrany poziom matury (`matura_settings`) — pełny docelowy zakres (patrz opis
      aplikacji wyżej).
   11. `supabase/migrations/0014_matura_writing.sql` — schemat „Wypowiedzi pisemnej":
      `matura_writing_tasks` (bank zadań z wzorcową odpowiedzią) i
      `matura_writing_submissions` (oceniane analitycznie przez AI wg 4 kryteriów CKE,
      patrz opis aplikacji wyżej) — osobne tabele od `matura_tasks`/`matura_task_attempts`
      z 0013, bo ocena jest holistyczna, nie dopasowaniem pojedynczych odpowiedzi.
   12. `supabase/migrations/0020_matura_language.sql` — wymiar języka w Maturze: kolumna
      `language` w `matura_sections` i w tabelach per-użytkownik, które trzymają poziom bez
      `section_id`. Wszystko, co wisi na `section_id`, język DZIEDZICZY, zamiast trzymać
      kopię, która mogłaby się rozjechać. Domyślne `'en'` sprawia, że istniejąca treść
      i postęp uczniów przechodzą migrację bez backfillu.
   13. `supabase/migrations/0021_matura_theory.sql` — biblioteka teorii i bank słownictwa:
      `matura_lessons` dostaje `slug` (własny adres lekcji), `summary`, `kind`
      (gramatyka/słownictwo/strategia) i szacowany czas; dochodzi `matura_lesson_progress`
      (znacznik „przerobione") oraz `matura_vocab_topics` / `_entries` / `_progress`
      (bloki tematyczne, hasła, powtórki na pudełkach Leitnera). Osobne tabele od
      `vocabulary_words` z 0001 — tamte są kluczowane poziomem CEFR, nie maturalnym, nie
      mają miejsca na tłumaczenie przykładu ani notatkę, a czyta je nieprzefiltrowany
      trener fiszek Linguo (wgranie tam haseł maturalnych zmieniłoby po cichu, czego uczy
      inna aplikacja). Uwaga: `matura_lessons.slug` jest `NOT NULL`, więc seedy lekcji
      trzeba uruchomić po tej migracji.
   14. `supabase/migrations/0023_matura_task_types.sql` — typ zadania CKE na każdym wierszu
      `matura_tasks` (kolumna `task_type`), czyli oś, wokół której ćwiczy się zamiast
      ponumerowanej listy. Klasyfikacja siedzi w funkcji `matura_infer_task_type`
      (polecenie + kształt itemów) i w triggerze `BEFORE INSERT/UPDATE`, a nie w jednorazowym
      `UPDATE` — seedy kasują i wstawiają swoje wiersze przy każdym uruchomieniu, więc
      jednorazowy backfill zgubiłby klasyfikację przy najbliższym `npm run db seed`. Reguły
      sprawdzono na komplecie `supabase/seed/matura/` i `matura-es/`: każde zaseedowane zadanie
      trafia we właściwy typ. Wypowiedź pisemna nie dostaje kolumny — jej typem jest
      `form_type`, ta migracja tylko poszerza dopuszczalne wartości o `artykul`
      i `list_formalny`. **Numer `0023` sprawdź przez `npm run db status` przed wgraniem** —
      patrz ostrzeżenie o kolizjach numeracji wyżej.
   15. `supabase/migrations/0024_algorytmy.sql` — schemat aplikacji Algorytmy: `algo_topics`,
      `algo_lessons` + `algo_lesson_progress`, `algo_exercises` (bank jednokrotnego wyboru
      z `task_type` **NOT NULL** od początku — w przeciwieństwie do Matury, gdzie kolumnę
      trzeba było dołożyć do istniejącego banku) oraz `algo_exercise_attempts`. Polityka
      `algo_exercises_insert_own` dopuszcza wiersz, którego `created_by` to wołający — dzięki
      temu kolejka ćwiczeń dogenerowuje zadania **bez klucza service-role**, dokładnie tak jak
      `geo_exercises`. Ten sam warunek: `npm run db status` przed wgraniem.

   **Seed — konto admina:**
   8. `supabase/seed/00_admin.sql` — konto administratora (patrz [niżej](#konto-administratora)).

   **Seed — angielski (język domyślny):**
   9. `01_vocabulary_a1.sql` … `01_vocabulary_b2.sql` — słownictwo EN (~1000 słówek).
   10. `02_grammar_a1.sql` … `02_grammar_b2.sql` — gramatyka EN (5 tematów × ~30 ćwiczeń/poziom).
   11. `03_learning_path.sql` — ścieżka nauki EN.

   **Seed — hiszpański (opcjonalnie, jeśli chcesz język ES):**
   12. `es_01_vocabulary_a1.sql` … `es_01_vocabulary_b2.sql`, `es_02_grammar_a1.sql` …
      `es_02_grammar_b2.sql`, a na końcu `es_03_learning_path.sql`.

   **Seed — rosyjski (opcjonalnie, jeśli chcesz język RU):**
   13. `ru_01_vocabulary_a1.sql` … `ru_02_grammar_b2.sql`, a na końcu `ru_03_learning_path.sql`.

   **Seed — Matma (zarchiwizowane):** aplikacja Matma została usunięta z kodu/UI, ale jej
   schemat (`0007_matma.sql`) i pliki seed w `supabase/seed/matma/` zostały celowo w repo —
   dane w bazie nie zostały skasowane. Nie ma już sensu ich uruchamiać na nowej instalacji.

   **Seed — Matura (angielski):**
   17. `supabase/seed/matura/01_sections.sql` — 4 części egzaminu × 2 poziomy
      (`matura_sections`), z wagami punktowymi (przybliżenie, patrz opis aplikacji wyżej).
   18. `supabase/seed/matura/02_lessons_srodki_jezykowe.sql` (poziom podstawowy, 10 lekcji)
      i `17_lessons_srodki_rozszerzona.sql` (rozszerzony, 10 lekcji) — teoria działu
      „Znajomość środków językowych". Podział na dwa pliki jest po poziomie, bo razem
      przekraczają dwa tysiące linii. Treść jsonb w formacie `GrammarBlock` — ten sam
      renderer co lekcje gramatyki w Linguo, poszerzony w 0017 o bloki ćwiczeniowe.
      Uruchom `01_sections.sql` wcześniej.
   19. `supabase/seed/matura/03_tasks_srodki_jezykowe.sql` — kuratorowany bank zadań
      (`source: 'curated'`), po 3 zadania na poziom. Uruchom `01_sections.sql` wcześniej.
   20. `supabase/seed/matura/04_lessons_pisanie.sql` — 8 lekcji (4 na poziom) dla działu
      „Wypowiedź pisemna", ułożonych wokół kryteriów oceniania, a nie wokół „jak dobrze
      pisać": kryteria się publikuje, więc da się nauczyć dokładnie tego, co liczy
      egzaminator. Punktacja musi zostać zgodna z `lib/matura/writing-grading.ts`, który
      tymi samymi kryteriami karmi oceniające AI. Uruchom `01_sections.sql` wcześniej.
   21. `supabase/seed/matura/05_writing_tasks_podstawowa.sql` i
      `06_writing_tasks_rozszerzona.sql` — bank zadań pisemnych (`matura_writing_tasks`),
      4 na poziom, część z prawdziwych tematów CKE (`source: 'past_exam'`) — patrz
      komentarz w każdym pliku po dokładne źródło — reszta oryginalne (`source: 'curated'`).
      Każde zadanie ma własną, oryginalną wzorcową odpowiedź. Uruchom `01_sections.sql`
      wcześniej.
   22. `supabase/seed/matura/07_lessons_czytanie.sql` i `08_tasks_czytanie.sql` — 5 lekcji
      + kuratorowany bank zadań (`source: 'curated'`) dla „Rozumienia tekstów pisanych", po
      3 zadania na poziom — oryginalne teksty w typach zadań prawdziwych arkuszy CKE
      (dopasowanie nagłówków, prawda/fałsz, tekst z lukami zdaniowymi, dopasowanie pytań
      do fragmentów). Lekcje są w większości `kind='strategia'`, bo w tym dziale punkty
      traci się na metodzie, nie na języku. Uruchom `01_sections.sql` wcześniej.
   23. `supabase/seed/matura/09_lessons_sluchanie.sql` i `10_tasks_sluchanie.sql` —
      5 lekcji + kuratorowany bank zadań dla „Rozumienia ze słuchu", po 2 zadania na
      poziom, każde osadzające prawdziwe nagranie BBC Learning English („6 Minute
      English", `content.youtubeVideoId`) — pytania zweryfikowane względem faktycznie
      pobranej transkrypcji nagrania, nie zgadywane. Uruchom `01_sections.sql` wcześniej.
   24. `supabase/seed/matura/11_vocab_topics.sql` — 15 bloków tematycznych zakresu
      z podstawy programowej. **Uruchom przed plikami `12`–`16`**, które szukają bloku po
      `slug`. Piętnasty blok (realioznawstwo) NIE jest blokiem z podstawy i jest tak
      opisany — pokrywa osobny wymóg CKE dotyczący wiedzy o krajach obszaru językowego.
   25. `supabase/seed/matura/12_vocab_*.sql` … `16_vocab_*.sql` — 425 haseł angielskich,
      po trzy bloki na plik. Kolumna `note` niesie to, czego para hasło–tłumaczenie nie
      unosi, a co realnie decyduje o punktach: niepoliczalność (`homework`, `luggage`,
      `research`), kolokacje (`take` vs `pass an exam`, `do` vs `make research`), przyimki
      ukryte przez polskie tłumaczenie (`good AT`, `rely ON`) i fałszywi przyjaciele
      (`sympathetic`, `novel`, `prejudice`, `pension`).

   **Seed — Matura (hiszpański):** komplet niezależny od angielskiego, w katalogu
   `supabase/seed/matura-es/`. Wymaga wcześniej migracji `0020_matura_language.sql`.
   26. `matura-es/01_sections.sql` — te same 4 części × 2 poziomy, tym razem z
      `language = 'es'`. **Uruchom przed pozostałymi plikami z tego katalogu.**
   27. `matura-es/02_lessons_srodki_jezykowe.sql` (podstawowa, 10 lekcji),
      `17_lessons_srodki_rozszerzona.sql` (rozszerzona, 9 lekcji) i
      `03_tasks_srodki_jezykowe.sql` (bank zadań: 3 na podstawie, 4 na rozszerzeniu).
      Kolejność lekcji jest podyktowana tym, ile dana rzecz kosztuje punktów, a nie
      układem podręcznika: najpierw ser/estar i por/para (są w prawie każdym arkuszu,
      a polski nie pomaga przy żadnym), potem rodzajniki (polski nie ma ich wcale),
      dopiero potem czasy przeszłe. Rozszerzenie: subjuntivo, okresy warunkowe, mowa
      zależna, perífrasis, strona bierna i SE, parafrazy.
   28. `matura-es/04_lessons_pisanie.sql` (8 lekcji), `05_writing_tasks_podstawowa.sql`,
      `06_writing_tasks_rozszerzona.sql` — teoria + po 3 zadania na poziom, każde z własną
      oryginalną wzorcową odpowiedzią. Wszystkie oznaczone `source: 'curated'` (nie
      `past_exam`) — są pisane w formacie CKE, ale nie są przepisanymi arkuszami, więc
      etykieta „prawdziwe zadanie CKE" byłaby nieuczciwa.
   29. `matura-es/07_lessons_czytanie.sql` i `08_tasks_czytanie.sql` — 5 lekcji + po
      2 zadania na poziom, oryginalne teksty w formatach CKE (wybór wielokrotny, dobieranie
      nagłówków, intencja autora, uzupełnianie luk zdaniami).
   30. `matura-es/09_lessons_sluchanie.sql` — **tylko lekcje (5), bez zadań.** Zadanie ze
      słuchu wymaga `content.youtubeVideoId` wskazującego na realne, wciąż dostępne
      nagranie; wymyślony identyfikator dałby uczniowi martwy odtwarzacz, co jest gorsze
      niż uczciwy stan „brak zadań". Skoro teoria niesie tu cały dział sama, jest
      odpowiednio obszerniejsza — z osobną lekcją o hiszpańszczyźnie mówionej (vale, o sea,
      połykane końcówki -ado) i o różnicach Hiszpania/Ameryka. Zadania hiszpańskie dodaj
      tak samo jak angielskie: wybierz nagranie, zweryfikuj identyfikator, dopiero potem
      napisz pytania.
   31. `matura-es/11_vocab_topics.sql` — te same 15 bloków tematycznych co po angielsku,
      z tymi samymi `slug`, żeby uczeń przełączający język trafiał na ten sam blok, a nie
      na inny. **Uruchom przed plikami `12`–`16`.**
   32. `matura-es/12_vocab_*.sql` … `16_vocab_*.sql` — 513 haseł hiszpańskich. W kolumnie
      `note` to, na czym Polacy realnie tracą punkty: `el pelo` w liczbie pojedynczej mimo
      polskiej mnogiej, `las gafas` zawsze w mnogiej, `caer bien` ze składnią jak `gustar`,
      `el mapa` i `el problema` rodzaju męskiego mimo końcówki `-a`, oraz fałszywi
      przyjaciele w rodzaju `embarazada`.

   Każdy plik seeda usuwa najpierw swoje dane (`delete ... where language = ... and level = ...`),
   więc można je bezpiecznie uruchomić ponownie — pliki jednego języka **nie ruszają** danych
   pozostałych języków. `*_03_learning_path.sql` wymaga wcześniej uruchomionych plików ze
   słownictwem i gramatyką danego języka (odwołuje się do ich kategorii i tematów).

   > ⚠️ Ponowne uruchomienie seeda **słownictwa** danego języka wstawia słówka z nowymi ID,
   > więc kasuje postęp opanowania słówek (`vocabulary_progress`) tego języka — to skutek
   > kaskady kluczy obcych, nie błąd. Uruchamiaj ponownie tylko wtedy, gdy naprawdę chcesz
   > odświeżyć pulę słówek.

   > ⚠️ Seedy **gramatyki** (`*02_grammar_*.sql`) czyszczą też etapy ścieżki nauki swojego
   > języka (etapy wskazują na tematy gramatyczne kluczem obcym). Po ich ponownym uruchomieniu
   > zawsze uruchom na końcu `*_03_learning_path.sql` tego języka, żeby odtworzyć ścieżkę.
3. W **Authentication → Providers** upewnij się, że logowanie e-mail/hasło jest włączone.
   Do szybkich testów lokalnych możesz wyłączyć "Confirm email" w
   **Authentication → Sign In / Providers**, żeby rejestracja od razu dawała aktywną sesję
   (w przeciwnym razie użytkownik musi potwierdzić adres e-mail przed pierwszym logowaniem).
4. Skopiuj **Project URL**, **anon public key** i **service_role key** z
   **Project Settings → API** do `.env.local`.

### Wgrywanie migracji z terminala

Zamiast klikać w SQL Editor można puścić migracje skryptem `scripts/db.mjs`. Wymaga jednej
dodatkowej zmiennej w `.env.local` — connection stringu z **Project Settings → Database →
Connection string → Session pooler** (port 5432; „Direct connection" jest IPv6-only i zwykle
nie łączy się z domowego łącza), z `[YOUR-PASSWORD]` podmienionym na hasło do bazy:

```bash
SUPABASE_DB_URL=postgresql://postgres.<ref>:<haslo>@aws-0-<region>.pooler.supabase.com:5432/postgres
```

```bash
npm run db status              # co jest wgrane, co czeka
npm run db baseline            # jednorazowo: oznacz już wklejone migracje jako wgrane
npm run db up                  # wgraj oczekujące migracje (każda w transakcji)
npm run db up -- --dry-run     # tylko pokaż, co poszłoby na bazę
npm run db sql supabase/seed/00_admin.sql
npm run db query "select count(*) from profiles"
```

Skrypt trzyma rejestr wgranych migracji w tabeli `public._migrations` (wersja, nazwa, suma
kontrolna pliku, data) — z włączonym RLS i odebranymi uprawnieniami dla `anon`/`authenticated`,
więc nie wychodzi przez PostgREST. `status` oznacza migrację jako `zmieniony`, jeśli plik
różni się od tego, co faktycznie poszło na bazę.

Na **istniejącej** bazie, gdzie migracje `0001`–`0009` wklejano ręcznie, uruchom najpierw
`npm run db baseline` — zapisze je w rejestrze **bez wykonywania SQL**. Bez tego `up`
spróbowałoby wgrać je od nowa. Na czystej bazie pomiń `baseline` i od razu zrób `up`.

Plik migracji, który nie może działać w transakcji (np. `CREATE INDEX CONCURRENTLY`), oznacz
komentarzem `-- no-transaction` w pierwszych liniach — skrypt puści go wtedy bez własnego
`BEGIN`/`COMMIT`.

> `SUPABASE_DB_URL` zawiera hasło do bazy i omija RLS. Trzyma się je wyłącznie w `.env.local`
> (jest w `.gitignore`) — nie dodawaj go do zmiennych środowiskowych na Vercelu, aplikacja
> go nie używa.

Cała logika Row Level Security (kto co widzi/edytuje) jest już zdefiniowana w migracji:
własne postępy widzi tylko właściciel, treści współdzielone (słówka, gramatyka, prace domowe)
są czytelne dla każdego zalogowanego użytkownika, a zapis do nich wymaga roli `admin`.

## Zmienne środowiskowe

Patrz `.env.example`. Wymagane:

| Zmienna | Opis |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL projektu Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publiczny klucz anon Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | klucz service_role — **tylko po stronie serwera**, używany m.in. do logowania po nazwie użytkownika |
| `GROQ_API_KEY` | klucz API Groq — funkcje AI (czytanie, pisanie, piosenki, gramatyka-przekształcenia) nie zadziałają bez niego, darmowy tier na [console.groq.com](https://console.groq.com/keys) |
| `NEXT_PUBLIC_SITE_URL` | publiczny URL wdrożenia (linki w e-mailach autoryzacyjnych) |

Opcjonalnie: `GROQ_MODEL` (domyślnie `llama-3.3-70b-versatile`).

## Konto administratora

Seed (`supabase/seed/00_admin.sql`) tworzy konto administratora bezpośrednio w schemacie
`auth` Supabase:

- **login:** `admin`
- **hasło:** `admin213`

Logowanie w aplikacji akceptuje login **lub** e-mail — dla konta admina wystarczy wpisać `admin`.

> ⚠️ **To hasło jest publiczne (jest w tym repozytorium).** Przed jakimkolwiek wdrożeniem
> produkcyjnym/publicznym zmień je w **Supabase Dashboard → Authentication → Users → admin →
> Reset password**, albo usuń to konto i utwórz własne z rolą `admin` w tabeli `profiles`.

## Testy end-to-end

[Playwright](https://playwright.dev) — bez mocka backendu, testy klikają po prawdziwej aplikacji
gadającej z prawdziwym Supabase (tak jak `npm run dev`), łącznie z prawdziwym ocenianiem AI. Na
razie pokrywają moduł **Matura z języka**:

```bash
npm run test:e2e       # wymaga wgranego seeda Matury i .env.local, patrz e2e/README.md
npm run test:e2e:ui    # tryb interaktywny
```

Szczegóły (co jest pokryte, jak działają jednorazowe konta testowe) w `e2e/README.md`.

## Struktura projektu

```
app/
  (main)/            # ekrany za logowaniem — wspólny layout z dolną nawigacją
    page.tsx          # PHOENIX: launcher (kafelki zainstalowanych aplikacji)
    aplikacje/         # PHOENIX: menedżer aplikacji (dodaj/usuń z ekranu głównego)
    profil/            # PHOENIX: profil, poziom, język, motyw, wylogowanie
    jezyki/            # LINGUO — mini-aplikacja językowa
      page.tsx          # dashboard („Dziś"): streak, etap ścieżki, prace domowe
      nauka/             # hub + wszystkie moduły nauki (fiszki, gramatyka, ...)
      prace-domowe/      # widok prac domowych użytkownika
      kalendarz/         # kalendarz, streaki, statystyki
      admin/             # panel administratora (prace domowe, ścieżki uczniów)
    matura/            # MATURA Z JĘZYKA — angielski albo hiszpański (CKE)
      page.tsx          # dashboard: wybór języka i poziomu / szacowany wynik
      nauka/             # hub 4 części egzaminu — wszystkie zbudowane
        [sectionSlug]/     # generyczna trasa dla 3 działów ocenianych dokładnym
                          # dopasowaniem: środki-jezykowe, czytanie, słuchanie
          teoria/[lessonSlug]/  # jedna lekcja teorii
          zadanie/[taskId]/     # jedno zadanie (osadza nagranie YouTube gdy
                                # content.youtubeVideoId jest ustawiony)
        pisanie/          # osobna trasa: teoria + bank zadań pisemnych + kompozycja
                          # oceniana przez AI (inny model danych — patrz opis wyżej)
          teoria/[lessonSlug]/  # trasa musi istnieć osobno: statyczny folder pisanie/
                                # przesłania segment [sectionSlug]; ciało jest wspólne
          zadanie/[taskId]/
      slownictwo/        # bank słownictwa — POZA nauka/, bo nie jest częścią arkusza
        dzial/[topicSlug]/       # jeden blok tematyczny: lista haseł z wyszukiwarką
          fiszki/                # trenażer jednego bloku
        powtorka/                # kolejka powtórek na dziś (Leitner, wszystkie bloki)
      ustawienia/        # zmiana języka i poziomu matury
      admin/import/      # panel admina: import arkusza PDF (+ opcjonalny klucz odpowiedzi)
  login/ register/ onboarding/   # ekrany publiczne / pierwsze logowanie
components/
  ui/                # podstawowe komponenty (Button, Card, Input, Badge, ...)
  layout/            # dolna nawigacja (per-aplikacja), nagłówek strony
  phoenix/           # komponenty powłoki (ikony aplikacji, menedżer)
  matura/            # komponenty Matury: język i poziom, dashboard, lista części,
                     # próba zadania, trenażer słownictwa, lista haseł, stopka lekcji
                     # (treść lekcji renderuje components/grammar/lesson)
  algorytmy/         # bloki lekcji Algorytmów: statyczne (kod, tabela złożoności,
                     # porównanie) plus interaktywne wizualizatory sortowania, BFS/DFS,
                     # wyszukiwania binarnego, stosu/kolejki i rzędów wzrostu
  gitara/            # diagram akordu (SVG, współdzielony przez bibliotekę akordów, bloki
                     # lekcji i kształty CAGED), narzędzia metronomu/stroika, przepływ
                     # importu śpiewnika PDF, bloki lekcji (chord-diagram, caged-shapes,
                     # fretboard-explorer, rhythm-values, progression, tab, ...)
  practice/          # kafelek typu zadania z licznikiem wykonań i przycisk „kolejne
                     # zadanie tego typu" — wspólne dla Matury i Geografii; formularze,
                     # nie linki, bo wydanie zadania bywa mutacją (generuje nowe)
  grammar/lesson/    # renderer bloków lekcji — wspólny dla Linguo i Matury. Bloki
                     # objaśniające (tabela, oś czasu, formuła, porównanie) plus
                     # ćwiczeniowe: fill-gap, match-pairs, order-words, conjugation,
                     # flashcards, key-phrases
  <moduł>/           # komponenty specyficzne dla danego modułu Linguo
lib/
  phoenix/           # rejestr aplikacji + akcje powłoki
  supabase/          # klienci Supabase (przeglądarka / serwer / service role)
  actions/, <moduł>/ # Server Actions per moduł
  ai.ts              # klient Groq + pomocnik do ustrukturyzowanych odpowiedzi JSON
  homework/progress.ts # automatyczne liczenie postępu prac domowych
  matura/            # silnik Matury: sekcje, ocena programistyczna środków językowych
                     # (bez AI), ocena AI wypowiedzi pisemnej wg kryteriów CKE, mastery
                     # per część, szacowany wynik, biblioteka teorii (theory.ts),
                     # bank słownictwa (vocab.ts) i powtórki Leitnera (vocab-review.ts);
                     # katalog typów zadań CKE (task-types.ts), kolejka ćwiczeń per typ
                     # (task-stock.ts, writing-stock.ts) i generatory świeżej treści
                     # (generate-tasks.ts)
  grammar/           # typy bloków lekcji (lesson-blocks.ts) + deterministyczne
                     # tasowanie ćwiczeń (shuffle.ts — Math.random rozjechałby hydratację)
  algorytmy/         # Algorytmy: katalog działów i typów zadań, typy bloków lekcji,
                     # kolejka ćwiczeń per typ (exercise-stock.ts) i generator zadań
  gitara/            # Gitara: teoria muzyki i kształty akordów (theory.ts, w tym 5
                     # kształtów CAGED wyprowadzonych transpozycją), Web Audio (syntezator
                     # strun Karplus-Strong, metronom z harmonogramem z wyprzedzeniem,
                     # stroik przez autokorelację), typy bloków lekcji, akcje serwerowe —
                     # bez banku zadań (uzasadnienie w migracji 0025 i lib/gitara/actions.ts)
  types/database.ts  # typy TypeScript odzwierciedlające schemat bazy
supabase/
  migrations/        # schemat SQL (0007 = Matma, 0008 = Paragony, 0009 = Schola,
                     # 0013 = Matura, 0016 = wymiar języka, 0017 = teoria i słownictwo,
                     # 0024 = Algorytmy, 0025 = Gitara)
  seed/               # dane początkowe (admin, słówka, gramatyka, matma/, matura/,
                     # matura-es/, algorytmy/, gitara/)
scripts/
  db.mjs             # runner migracji i skryptów SQL (`npm run db`)
  algorytmy-build-lessons.mjs # walidacja lekcji Algorytmów (JSON) → 03_lessons.sql
proxy.ts             # odświeżanie sesji Supabase + ochrona tras (Next.js 16 "proxy")
```

## Deploy na Vercel

1. Wypchnij repozytorium na GitHub/GitLab/Bitbucket.
2. Na [vercel.com](https://vercel.com) wybierz **Add New → Project** i zaimportuj repozytorium
   (Next.js zostanie wykryty automatycznie, nie trzeba zmieniać ustawień builda).
3. W **Settings → Environment Variables** dodaj wszystkie zmienne z sekcji
   [Zmienne środowiskowe](#zmienne-środowiskowe) (dla `NEXT_PUBLIC_SITE_URL` wpisz docelowy
   adres `https://twoja-domena.vercel.app`).
4. Wykonaj kroki z sekcji [Konfiguracja Supabase](#konfiguracja-supabase), jeśli jeszcze
   tego nie zrobiono (migracja + seed muszą być uruchomione na tej samej instancji Supabase,
   na którą wskazują zmienne środowiskowe).
5. W Supabase, w **Authentication → URL Configuration**, ustaw **Site URL** oraz
   **Redirect URLs** na adres wdrożenia z Vercela, żeby linki autoryzacyjne działały poprawnie.
6. Kliknij **Deploy**. Kolejne pushe do gałęzi produkcyjnej wdrażają się automatycznie.


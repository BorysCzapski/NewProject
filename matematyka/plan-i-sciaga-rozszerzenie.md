# Matematyka rozszerzona: plan na 60% i ściąga z działów do nadrobienia

Cel: 60% (ok. 30 z 50 pkt).

Umiesz: pochodną i optymalizację, trygonometrię, ciągi, wielomiany i parametr, logarytmy i wartość bezwzględną. To zwykle ponad połowa arkusza, więc **na tym zbierasz główne punkty**.

Do nadrobienia, od najbardziej opłacalnego:
1. **Prawdopodobieństwo i kombinatoryka.** Zawsze 1–2 zadania, schematyczne, szybko się uczy.
2. **Geometria analityczna.** Same wzory i rachunki, mało „pomysłu”.
3. **Planimetria i stereometria.** Najtrudniej szybko nadrobić. Celuj w częściowe punkty: rysunek, oznaczenia, pierwszy krok.

## Plan
| Kiedy | Co |
|---|---|
| sob. wieczór (1,5 h) | prawdopodobieństwo: wzory poniżej + 6–8 zadań z arkuszy CKE |
| ndz. 16:00–17:30 | geometria analityczna: wzory + 6 zadań |
| ndz. 17:30–19:00 | planimetria (tw. sinusów, cosinusów, pola) + 1 ostrosłup prawidłowy |
| pon. po próbnej infy | **ok. 5 h według planu w sekcji 7**: każdy mocny dział według schematu z sekcji 0, potem mini-arkusz na czas |
| wt. rano | 15–20 min: przejrzyj **sekcję 0 (schematy na start)** i wzory z działów do nadrobienia |

Na maturze masz **kartę wzorów CKE**. Część poniższych wzorów tam jest, ale trzeba wiedzieć, kiedy którego użyć.

---

## 0. Schematy na start: działy, które umiesz
Cel: na maturze **od razu wiedzieć, jak zacząć**. Każdy krok zapisuj w rozwiązaniu, bo punkty są za kolejne etapy, nawet bez końcowego wyniku.

### 0.1 Optymalizacja (najwięcej punktów w jednym zadaniu)
1. **Zmienna**: oznacz x jako to, co może się zmieniać (bok, długość, czas). Zrób rysunek.
2. **Zależność**: z warunku zadania (obwód, objętość, pole) wyznacz drugą wielkość przez x.
3. **Funkcja**: zapisz wielkość do zoptymalizowania jako f(x), tylko od x.
4. **Dziedzina**: x > 0 i to, co wynika z sytuacji (np. druga długość też > 0). **Za dziedzinę jest osobny punkt!**
5. **Pochodna** f′(x), przyrównaj do 0, rozwiąż.
6. **Znak pochodnej** (tabelka albo szkic): rośnie/maleje, czyli jest maksimum albo minimum.
7. **Odpowiedź**: policz to, o co pytają (często nie x, tylko wymiary albo wartość f).

### 0.2 Pochodna: monotoniczność, ekstrema, styczna
- Monotoniczność: dziedzina → f′(x) → miejsca zerowe f′ → znak f′ → przedziały (rośnie dla f′ > 0, maleje dla f′ < 0).
- Ekstrema: tam, gdzie f′ zmienia znak (+ → − to max, − → + to min).
- **Styczna w punkcie x₀**: y = f′(x₀)(x − x₀) + f(x₀). Gdy styczna ma być równoległa do prostej o współczynniku a: rozwiąż f′(x₀) = a.
- Pochodna ułamka: (u/v)′ = (u′v − uv′) / v².

### 0.3 Równanie kwadratowe z parametrem m (bardzo częste)
1. **Warunek, że to jest kwadratowe**: współczynnik przy x² ≠ 0 (jeśli zależy od m).
2. **Liczba pierwiastków**: Δ > 0 (dwa różne), Δ = 0 (jeden), Δ ≥ 0 (są jakieś).
3. **Warunek z treści** zapisany przez **wzory Viète'a**: x₁ + x₂ = −b/a, x₁·x₂ = c/a. Przydatne przekształcenia:
   - x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂
   - 1/x₁ + 1/x₂ = (x₁ + x₂) / (x₁x₂)
   - |x₁ − x₂| = √Δ / |a|
   - x₁³ + x₂³ = (x₁ + x₂)³ − 3x₁x₂(x₁ + x₂)
   - oba dodatnie: Δ > 0, x₁ + x₂ > 0, x₁x₂ > 0; różnych znaków: x₁x₂ < 0
4. Rozwiąż każdy warunek osobno, potem **część wspólna** (oś liczbowa).
5. Odpowiedź: zbiór wartości m.

### 0.4 Wielomiany
- **Tw. Bézouta**: W(a) = 0 ⟺ (x − a) dzieli W(x). Reszta z dzielenia przez (x − a) to W(a).
- Reszta z dzielenia przez wielomian stopnia 2 ma postać ax + b. Wstaw pierwiastki dzielnika i ułóż układ równań.
- Pierwiastki wymierne: p/q, p dzieli wyraz wolny, q dzieli współczynnik przy najwyższej potędze. Sprawdzaj ±1, ±2, …
- Rozkład: grupowanie wyrazów albo dzielenie przez (x − a) (schemat Hornera).
- Pierwiastek k-krotny: (x − a)ᵏ jest w rozkładzie. Nierówność wielomianowa: pierwiastki na osi, szkic „wężyka” od prawej z góry (gdy współczynnik wiodący > 0), przy krotności parzystej wykres się odbija.

### 0.5 Trygonometria
1. Sprowadź do **jednej funkcji** (sin²x + cos²x = 1, tg x = sin x / cos x) albo do iloczynu = 0 (wyłącz przed nawias).
2. Wzory: sin 2x = 2 sin x cos x, cos 2x = cos²x − sin²x = 1 − 2sin²x = 2cos²x − 1.
3. Podstawienie t = sin x (albo cos x), **pamiętaj o −1 ≤ t ≤ 1**.
4. Rozwiązania ogólne: sin x = a → x = x₀ + 2kπ lub x = π − x₀ + 2kπ; cos x = a → x = ±x₀ + 2kπ; tg x = a → x = x₀ + kπ.
5. Jeśli jest przedział (np. ⟨0, 2π⟩): wypisz konkretne rozwiązania, które do niego wpadają.
6. Dziedzina: przy tg x jest cos x ≠ 0, przy ułamkach mianownik ≠ 0.

### 0.6 Ciągi
- Arytmetyczny: aₙ = a₁ + (n−1)r, Sₙ = (a₁ + aₙ)/2 · n. Trzy wyrazy a, b, c: **2b = a + c**.
- Geometryczny: aₙ = a₁·qⁿ⁻¹, Sₙ = a₁(1 − qⁿ)/(1 − q). Trzy wyrazy: **b² = a·c**.
- **Szereg geometryczny nieskończony**: S = a₁ / (1 − q), tylko gdy **|q| < 1** (sprawdź ten warunek, jest za niego punkt).
- Granica ciągu: podziel licznik i mianownik przez najwyższą potęgę n.
- Typowe zadanie „trzy liczby tworzą ciąg arytmetyczny, a po zmianie geometryczny”: zapisz je jako a − r, a, a + r, ułóż równanie z b² = a·c.
- Monotoniczność: zbadaj znak aₙ₊₁ − aₙ.

### 0.7 Logarytmy
1. **Dziedzina najpierw**: liczba logarytmowana > 0, podstawa > 0 i ≠ 1.
2. Wzory: log(xy) = log x + log y, log(x/y) = log x − log y, log xᵏ = k·log x, zmiana podstawy log_a b = log_c b / log_c a.
3. Sprowadź do log_a(coś) = log_a(coś) albo log_a(coś) = liczba, wtedy coś = a^liczba.
4. Nierówność: podstawa > 1 → znak zostaje, podstawa w (0, 1) → **znak się odwraca**.
5. Sprawdź wynik z dziedziną.

### 0.8 Wartość bezwzględna
1. Znajdź miejsca zerowe wyrażeń pod |…|.
2. Podziel oś na przedziały.
3. W każdym przedziale opuść moduły ze znakiem (+ albo −) i rozwiąż.
4. **Wynik z przedziału bierz tylko, jeśli do niego należy.** Potem zsumuj wyniki.
- Szybkie przypadki: |x − a| < b ⟺ a − b < x < a + b; |x − a| > b ⟺ x < a − b lub x > a + b.

---

## 1. Kombinatoryka
| Sytuacja | Wzór |
|---|---|
| ustawienie n różnych elementów w kolejce | n! |
| wybór k z n, **kolejność ważna**, bez powtórzeń | n! / (n−k)! |
| wybór k z n, **kolejność ważna**, z powtórzeniami (np. kody) | nᵏ |
| wybór k z n, **kolejność nieważna** (podzbiory, komisje) | C(n, k) = n! / (k!(n−k)!) |

Reguła mnożenia: etapy po kolei, liczby możliwości się mnoży. „Co najmniej jeden” → licz przez **zdarzenie przeciwne**: 1 − P(żaden).

Typowe: liczby czterocyfrowe (pierwsza cyfra ≠ 0!), liczby parzyste (ostatnia cyfra parzysta, zacznij od niej), rozmieszczanie kul w szufladach.

## 2. Prawdopodobieństwo
- Klasyczne: **P(A) = |A| / |Ω|**. Najpierw policz Ω tak samo „dokładnie” jak A (z kolejnością albo bez, w obu tak samo).
- Przeciwne: P(A′) = 1 − P(A).
- Suma: P(A ∪ B) = P(A) + P(B) − P(A ∩ B).
- **Warunkowe:** P(A | B) = P(A ∩ B) / P(B).
- **Całkowite** (dwuetapowe: najpierw losuję urnę, potem kulę): P(A) = P(B₁)·P(A|B₁) + P(B₂)·P(A|B₂) + … Narysuj **drzewko**: mnożysz wzdłuż gałęzi, dodajesz gałęzie prowadzące do sukcesu.
- **Bernoulli** (n powtórzeń, sukces z p): P(dokładnie k sukcesów) = C(n, k) · pᵏ · (1−p)ⁿ⁻ᵏ.
- Niezależność: P(A ∩ B) = P(A)·P(B).

Szkielet rozwiązania (punkty są za to):
1. Opis Ω i |Ω|.
2. Opis zdarzenia A i |A|.
3. P(A) = …, wynik jako ułamek nieskracalny (albo jak w poleceniu).

## 3. Geometria analityczna
- Odległość punktów: |AB| = √((x₂−x₁)² + (y₂−y₁)²).
- Środek odcinka: ((x₁+x₂)/2, (y₁+y₂)/2).
- Prosta: y = ax + b. Przez dwa punkty: a = (y₂−y₁)/(x₂−x₁).
- **Równoległe:** a₁ = a₂. **Prostopadłe:** a₁ · a₂ = −1.
- Postać ogólna: Ax + By + C = 0. **Odległość punktu (x₀, y₀) od prostej:** |Ax₀ + By₀ + C| / √(A² + B²).
- **Okrąg:** (x−a)² + (y−b)² = r², środek (a, b), promień r. Z postaci x² + y² − 2ax − 2by + c = 0: r² = a² + b² − c (musi być > 0).
- **Styczna do okręgu:** odległość środka od prostej = r. Przecięcie prostej z okręgiem: wstaw y z prostej do równania okręgu i licz Δ (Δ > 0 dwa punkty, Δ = 0 styczna, Δ < 0 brak).
- Pole trójkąta z wierzchołków: P = ½ |(x_B−x_A)(y_C−y_A) − (y_B−y_A)(x_C−x_A)|.
- Wektor AB = [x_B−x_A, y_B−y_A]. Równoległobok ABCD: wektor AB = wektor DC.
- Symetralna odcinka: prosta prostopadła przez środek odcinka.

## 4. Planimetria
- **Tw. cosinusów:** a² = b² + c² − 2bc·cos α (masz dwa boki i kąt między nimi albo trzy boki).
- **Tw. sinusów:** a / sin α = b / sin β = 2R (R = promień okręgu opisanego).
- Pole: P = ½ab·sin γ, P = ½ a·h, wzór Herona P = √(p(p−a)(p−b)(p−c)), p = obwód / 2.
- Okrąg wpisany: **r = P / p**. Okrąg opisany: **R = abc / (4P)**.
- Trójkąt prostokątny: R = połowa przeciwprostokątnej, r = (a + b − c) / 2.
- Kąt wpisany = połowa kąta środkowego opartego na tym samym łuku. Kąt wpisany oparty na średnicy = 90°.
- Czworokąt wpisany w okrąg: przeciwległe kąty sumują się do 180°. Opisany na okręgu: a + c = b + d.
- Podobieństwo w skali k: długości ×k, pola ×k².
- Dwusieczna kąta w trójkącie dzieli przeciwległy bok w stosunku sąsiednich boków.

## 5. Stereometria (minimum)
- Objętość: graniastosłup V = P_p·H, ostrosłup V = ⅓·P_p·H, walec πr²H, stożek ⅓πr²H, kula ⁴⁄₃πr³.
- **Ostrosłup prawidłowy czworokątny** (podstawa: kwadrat o boku a): przekątna a√2, spodek wysokości w środku kwadratu. Trójkąt prostokątny do kąta krawędzi bocznej z podstawą: H, ½a√2, krawędź boczna. Do kąta ściany bocznej z podstawą: H, ½a, wysokość ściany bocznej.
- **Ostrosłup prawidłowy trójkątny** (podstawa: trójkąt równoboczny): spodek wysokości dzieli wysokość podstawy h = a√3/2 w stosunku 2 : 1, czyli ⅔h od wierzchołka i ⅓h od boku.
- Zawsze: **rysunek, zaznaczony szukany kąt, trójkąt prostokątny, funkcja trygonometryczna**. Za samo dobre wskazanie kąta często jest punkt.

## 6. Strategia na arkusz (60%)
1. Przejrzyj cały arkusz (3 min), zaznacz zadania z działów, które umiesz.
2. Zrób je najpierw. Pochodna/optymalizacja i parametr to zwykle najwięcej punktów w jednym zadaniu.
3. Potem prawdopodobieństwo i analityczna według schematów wyżej.
4. Zadania z geometrii: rysunek, oznaczenia, wypisane zależności, nawet bez dokończenia. Punkty cząstkowe są za postęp.
5. Nie zostawiaj pustych zadań zamkniętych. Zadania kodowane (wpisz cyfry) też zrób, nawet szacując.

## 7. Poniedziałek po próbnej z infy: konkretny plan
Godziny zakładają koniec matury z infy ok. 12:30. Jeśli kończy się inaczej, przesuń wszystko.

Każdy blok robisz tak: **przeczytaj schemat z sekcji 0 (2–3 min) → zakryj go → 2 zadania z arkuszy CKE (rozszerzenie, np. maj 2024, maj 2025) z danego działu → sprawdź z kluczem**. Liczy się to, czy wiesz, **jak zacząć**. Jeśli po 5 min nie masz pomysłu, zajrzyj do schematu, a nie do rozwiązania.

| Godz. | Co |
|---|---|
| 12:30–14:00 | powrót, obiad, odpoczynek, nie myśl o infie |
| 14:00–15:00 | **0.1 optymalizacja** (2 zadania) + **0.2 styczna/monotoniczność** (1 zadanie) |
| 15:00–15:10 | przerwa |
| 15:10–16:10 | **0.3 parametr + Viète** (2 zadania) + **0.4 wielomian/reszta** (1 zadanie) |
| 16:10–16:50 | **0.5 trygonometria** (1 zadanie) + **0.7/0.8 logarytmy, \|x\|** (1 zadanie) |
| 16:50–17:10 | przerwa |
| 17:10–17:50 | **0.6 ciągi** (2 zadania, w tym szereg geometryczny) |
| 17:50–18:40 | **5. stereometria**: ostrosłup prawidłowy (1 zadanie) + 1 planimetria z tw. cosinusów/sinusów |
| 18:40–19:15 | kolacja |
| 19:15–20:30 | **mini-arkusz na czas (75 min)**: 6 zadań mieszanych z jednego arkusza (optymalizacja, parametr, trygonometria, ciąg, prawdopodobieństwo, analityczna) |
| 20:30–21:00 | sprawdzenie z kluczem, błędy dopisz na kartce „uważaj na…” |
| 21:00–21:30 | lekko: przeczytaj sekcję 0 jeszcze raz, przygotuj rzeczy na wtorek (dowód, czarny długopis, linijka, cyrkiel, kalkulator prosty) |
| 22:30 | spać |

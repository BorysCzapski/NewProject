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
| pon. po próbnej (3 h) | 1 h: po jednym typowym zadaniu z każdego działu, który umiesz (pochodna, ciąg, parametr, trygonometria, log). 2 h: arkusz rozszerzony na czas albo jego połowa, potem sprawdzenie z kluczem |
| wt. rano | 10 min: przejrzyj tę ściągę |

Na maturze masz **kartę wzorów CKE**. Część poniższych wzorów tam jest, ale trzeba wiedzieć, kiedy którego użyć.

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

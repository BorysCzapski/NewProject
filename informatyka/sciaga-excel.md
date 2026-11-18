# Ściąga: Excel na maturę z informatyki

Nazwy funkcji po polsku (Excel PL), w nawiasie angielskie. Separator argumentów to `;`.

## 1. Wczytanie pliku `.txt`
1. **Dane → Z tekstu/CSV** (albo Plik → Otwórz → wszystkie pliki). Ogranicznik: **tabulator**. Kodowanie: UTF-8 lub 1250.
2. Jeśli liczby `7,78` wczytały się jako tekst: w kreatorze ustaw **ustawienia regionalne: polski**, albo zamień `.` na `,` (Ctrl+H).
3. Godziny `07:42:56` i daty `2022-01-01` muszą być typu godzina/data. Sprawdź, czy są wyrównane do **prawej**. Wyrównane do lewej to tekst, więc użyj `WARTOŚĆ()`.
4. Zapisz od razu jako `.xlsx` pod nazwą z polecenia, w folderze z PESEL-em.

## 2. Funkcje, które się powtarzają
| Do czego | Wzór |
|---|---|
| suma / średnia / min / max | `SUMA`, `ŚREDNIA`, `MIN`, `MAX` |
| suma z warunkiem | `SUMA.JEŻELI(zakres;"kryt";suma_zakres)`, `SUMA.WARUNKÓW` |
| liczenie z warunkiem | `LICZ.JEŻELI(zakres;"<50")`, `LICZ.WARUNKI` |
| średnia z warunkiem | `ŚREDNIA.JEŻELI`, `ŚREDNIA.WARUNKÓW` |
| max / min z warunkiem | `MAKS.WARUNKÓW`, `MIN.WARUNKÓW` |
| warunek | `JEŻELI(test;gdy_prawda;gdy_fałsz)`, `ORAZ(a;b)`, `LUB(a;b)` |
| zaokrąglanie | `ZAOKR(x;2)`, `ZAOKR.W.DÓŁ(x;0)`, `ZAOKR.W.GÓRĘ(x;0)` |
| data | `MIESIĄC(d)`, `ROK(d)`, `DZIEŃ(d)`, `DZIEŃ.TYG(d;2)` (poniedziałek = 1, piątek = 5) |
| godziny z różnicy czasów | `=(C2-B2)*24` (czas w Excelu to ułamek doby) |
| wyszukiwanie | `INDEKS(kolumna;PODAJ.POZYCJĘ(wartość;kolumna;0))`, `WYSZUKAJ.PIONOWO(w;tab;nr;0)` |
| tekst | `LEWY`, `PRAWY`, `FRAGMENT.TEKSTU`, `DŁ`, `ZNAJDŹ` |
| unikalne | `UNIKATOWE` (Excel 365), albo tabela przestawna |

## 3. Wzorce rozwiązań
**Kolumna pomocnicza z licznikiem ciągu** (najdłuższy ciąg dni spełniających warunek):
`=JEŻELI(warunek;H2+1;0)` przeciągnięte w dół, potem `=MAX(H:H)`. Początek ciągu: `INDEKS(A:A;PODAJ.POZYCJĘ(MAX(H:H);H:H;0)-MAX(H:H)+1)`.

**Symulacja dzień po dniu** (konto, magazyn, staw): jedna kolumna na stan. Pierwszy wiersz to wartość startowa, każdy następny `=poprzedni + zmiana`. Parametry (np. wydajność, liczba ryb) trzymaj w osobnej komórce, odwołując się do niej jako `$G$1`.

**Narastająco:** `=SUMA($E$2:E2)`.

**Minimalna wartość startowa, żeby stan nie spadł poniżej 0:** policz stan bez wartości startowej, potem `=ZAOKR.W.GÓRĘ(-MIN(K:K);0)`.

**Szukanie parametru** (np. „najmniej amurów”): podstaw wartość do komórki parametru i patrz na `MAX` lub `LICZ.JEŻELI`. **Narzędzia danych → Analiza symulacji → Szukaj wyniku** też działa.

## 4. Tabela przestawna (zestawienia)
1. Zaznacz dane → **Wstawianie → Tabela przestawna**.
2. Przeciągnij pole do **Wiersze**, a liczone do **Wartości**.
3. Zmiana działania: klik w pole w Wartościach → **Ustawienia pola wartości** → Suma / Licznik / Średnia / Maks.
4. Sortowanie: prawy klawisz na wartości → **Sortuj → od największych do najmniejszych**.
5. Format liczb: w tym samym oknie **Format liczby**.
6. Wiersze = miesiąc wymaga kolumny pomocniczej `=MIESIĄC(A2)`, chyba że pogrupujesz daty (**Grupuj → Miesiące**).

## 5. Wykres (osobne punkty w ocenie!)
1. Zaznacz wynik zestawienia → **Wstawianie → Wykres**. Typ zgodnie z poleceniem (liniowy / kolumnowy / kołowy).
2. **Tytuł wykresu**.
3. **Tytuły osi** (Elementy wykresu `+` → Tytuły osi). Na osi X np. „Liczba godzin nasłonecznienia”, na Y np. „Średnia energia [kWh]”.
4. **Legenda** zostaje, gdy jest więcej niż jedna seria (nazwy serii muszą być sensowne).
5. Oś X ma pokazywać kategorie (miesiące, godziny), nie numery 1, 2, 3. Jeśli pokazuje numery: **Zaznacz dane → Edytuj etykiety osi poziomej**.
6. Wykres zapisz w pliku zgodnie z poleceniem (często ten sam `.xlsx`, osobny arkusz albo osobny plik).

## 6. Formatowanie warunkowe
**Narzędzia główne → Formatowanie warunkowe → Nowa reguła → Użyj formuły**. Przykład: podświetlenie najmniejszej wartości w wierszu: `=B2=MIN($B2:$F2)`.

## 7. Pułapki
- Wynik odpowiedzi w poleceniu zawsze ma format (zaokrąglenie, jednostki). Sprawdź to przed zapisem.
- `ZAOKR.W.DÓŁ` kontra `ZAOKR`: w poleceniach pisze „w dół” albo „w górę”, nie zgaduj.
- Odwołania względne i bezwzględne: `$G$1` dla parametrów, `G1` dla danych.
- Dla ciągów „nie wzrasta / nie maleje” używaj `<=` i `>=` (znak równości też spełnia warunek).
- Daty jako tekst (`2022-01-01` w lewym marginesie) psują `MIESIĄC` i sortowanie.
- Najpierw sprawdź **kontrolę z polecenia** (np. 162,68 kWh dla stycznia), dopiero potem licz resztę.
- Zapisuj plik co kilka minut. Na maturze zapis przed końcem czasu jest obowiązkowy.

# Excel i bazy danych: zadania z 3 arkuszy (2025 czerwiec, 2026 maj, 2026 czerwiec)

Zrobione na podstawie treści zadań z PDF-ów. Nie mam plików z danymi (`.txt`), więc wyniki liczbowe z danych policzysz sam, a ja podaję metodę, formuły i zapytania. Wyjątek: zadania ze stawem (7.3 i 7.4), bo tam wszystkie dane są w treści.

Arkusz w tej formule ma 3 typy zadań, które się powtarzają:
1. **Arkusz kalkulacyjny** (jedno duże zadanie z danymi z pliku `.txt`, wykres).
2. **Bazy danych** (kilka plików/tabel, zapytania w Excelu/Accessie, na końcu 1–2 zapytania SQL).
3. **Programowanie** (rekurencja, algorytmy), tego tu nie ma.

---

## A. ARKUSZ KALKULACYJNY

### 2025 czerwiec, zadanie 6. Fotowoltaika (plik `fotowoltaika.txt`)
Kolumny: A data, B wsch, C zach, D st_zach, E produkcja, F oddanie, G pobranie. Dane od wiersza 2.

**6.1 Zużycie roczne** = pobranie + produkcja − oddanie:
`=SUMA(G:G)+SUMA(E:E)-SUMA(F:F)`
Kontrola: dla samego stycznia ma wyjść 162,68 (użyj `SUMA.JEŻELI` po miesiącu lub zsumuj styczeń ręcznie).

**6.2 Najdłuższy ciąg dni** (zachmurzenie nie rośnie, produkcja nie maleje). Kolumna pomocnicza H (od wiersza 3, w H2 wpisz 0):
`=JEŻELI(ORAZ(D3<=D2;E3>=E2);H2+1;0)`
- Długość ciągu: `=MAX(H:H)`
- Data początku: `=INDEKS(A:A;PODAJ.POZYCJĘ(MAX(H:H);H:H;0)-MAX(H:H)+1)`
Kontrola z treści: w przykładowym fragmencie wychodzi długość 4 i początek 2022-01-22.

**6.3 Czas nasłonecznienia i zestawienie.** Kolumna I: `=ZAOKR.W.DÓŁ((C2-B2)*24;0)` (godziny, zaokrąglone w dół). Potem **tabela przestawna**: Wiersze = I, Wartości = Średnia z E, Średnia z F, Średnia z G. Na tej podstawie **wykres liniowy** z tytułem, legendą i opisami osi. Jeśli czasy wczytały się jako tekst, użyj `=ZAOKR.W.DÓŁ((WARTOŚĆ(C2)-WARTOŚĆ(B2))*24;0)`.

**6.4 Konto w zakładzie energetycznym.** Do konta trafia 80% oddanej energii, a pobranie ją zmniejsza.
- Kolumna J (stan na koniec dnia). W J2: `=100+0,8*F2-G2`, w J3: `=J2+0,8*F3-G3` i przeciągnij.
- a) Dni ze stanem poniżej 50: `=LICZ.JEŻELI(J:J;"<50")`
- b) Minimalny stan początkowy: kolumna K bez początkowych 100. K2: `=0,8*F2-G2`, K3: `=K2+0,8*F3-G3`. Wtedy minimalny start to `=ZAOKR.W.GÓRĘ(-MIN(K:K);0)` (jeśli minimum ujemne).
Kontrola: przy 100 kWh na koniec 31.01 ma być 78,634.

---

### 2026 maj, zadanie 7. Staw (plik `staw.txt`: Data, Temp, Opady)
**7.1 Średnie miesięczne temperatury.** Kolumna D: `=MIESIĄC(A2)`. Tabela przestawna: Wiersze = D, Wartości = Średnia z Temp. Zaokrąglij: `=ZAOKR(…;1)` albo format liczby z 1 miejscem. **Wykres kolumnowy** z tytułem, opisami osi i miesiącami na osi X.

**7.2 Najdłuższy ciąg dni bez opadów w każdym miesiącu.** Kolumna E (od wiersza 3, E2 policz osobno):
`=JEŻELI(C3=0;JEŻELI(MIESIĄC(A3)=MIESIĄC(A2);E2;0)+1;0)`
(w E2: `=JEŻELI(C2=0;1;0)`). Maksimum na miesiąc: w tabeli przestawnej Wiersze = D, Wartości = Maks z E, albo `=MAKS.WARUNKÓW(E:E;D:D;1)`.

**7.3 i 7.4 (rzęsa wodna)**, symulacja dzień po dniu. Wszystkie dane są w treści, więc to policzyłem. Wynik zgadza się z kontrolą z treści (30 kwietnia rano: 25,79%).
Model: poranek dnia n+1 = (powierzchnia rano w dniu n − 0,25 · liczba amurów − 60 m² w piątek) · 1,0175. Start 1 marca 2023 (to środa): 2000 m².
- **7.3:** po raz pierwszy ponad 75% (7500 m²): **dzień 167 licząc od 1 marca, czyli 14 sierpnia 2023** (ok. 7536,7 m²).
- **7.4:** najmniej amurów, żeby przez cały okres było najwyżej 50% (5000 m²): **94 amury**.

Jak to zrobić w Excelu: kolumna A: kolejne dni 1–184, B: data (`=DATA(2023;3;1)+A2-1`), C: powierzchnia rano (C2 = 2000), D: `=JEŻELI(DZIEŃ.TYG(B2;2)=5;60;0)` (piątek), a kolejny wiersz C3: `=(C2-$G$1*0,25-D2)*1,0175`, gdzie G1 = liczba amurów. W 7.4 zmieniaj G1, aż `=MAX(C:C)` będzie ≤ 5000.

---

### 2026 czerwiec, zadanie 7. Recykling (plik `dostawy.txt`: Nr_dostawy, Data, Dostawca, Liczba_kg)
**7.1** Tabela przestawna: Wiersze = Data, Wartości = Suma z Liczba_kg, sortuj malejąco. Pierwszy wiersz to szukana data i kilogramy.

**7.2** Ile razy ten sam dostawca przywiózł materiał dokładnie 2 razy w jednym dniu. Kolumna E: `=LICZ.WARUNKI(B:B;B2;C:C;C2)`. Wynik: liczba wierszy z E = 2, podzielona przez 2: `=LICZ.JEŻELI(E:E;2)/2`.

**7.3** Miesiąc: `=MIESIĄC(B2)`. Tabela przestawna: Wiersze = miesiąc, Wartości = Suma z kg. **Wykres kolumnowy** (tytuł, nazwy miesięcy na osi X).

**7.4 i 7.5 (magazyn).** Najpierw zestawienie dzienne (unikalne daty z sumą dostaw, np. z tabeli przestawnej, skopiowane do osobnego arkusza):
- A: data, B: dostawy dnia, C: rano (stan przed przetwarzaniem), D: przetworzone, E: stan na koniec dnia.
- C pierwszego dnia = 5000, kolejne `=E(poprzednia)`.
- D: `=MIN(C2;$H$1)` gdzie H1 = wydajność (3900).
- E: `=C2-D2+B2`.
- **7.4:** `=MAX(E:E)` i data: `=INDEKS(A:A;PODAJ.POZYCJĘ(MAX(E:E);E:E;0))`.
- **7.5:** zmieniaj H1 (3900, 4000, …). Szukasz największej wydajności, przy której **każdego dnia** `D = H1`, czyli `=LICZ.JEŻELI(D:D;"<"&H1)=0`. Zwiększaj H1 aż warunek przestanie być spełniony, ostatnia dobra wartość to odpowiedź (z dokładnością do 1 kg).

---

## B. BAZY DANYCH (Access lub SQL)

W arkuszach pierwsze zadania można policzyć w Excelu, a ostatnie 1–2 to zawsze **zapytania SQL** pisane ręcznie (bez bazy, w arkuszu). Poniżej zapytania w MySQL/MariaDB.

### 2025 czerwiec, zadanie 7. Fryzjerzy
Tabele: `klienci(id_klienta, imie, nazwisko, emeryt)`, `fryzjerzy(id_fryzjera, imie)`, `uslugi(id_uslugi, nazwa, cena)`, `wizyty(id_wizyty, id_klienta, id_fryzjera, id_uslugi, termin)`.
Uwaga: w treści zadania pole nazywa się `id_fryzjera`, ale sprawdź nagłówek w prawdziwym pliku (w innych arkuszach zdarzały się literówki).

**7.1 Kto wydał najwięcej:**
```sql
SELECT k.imie, k.nazwisko, SUM(u.cena) AS suma
FROM wizyty w
JOIN klienci k ON w.id_klienta = k.id_klienta
JOIN uslugi u ON w.id_uslugi = u.id_uslugi
GROUP BY k.id_klienta, k.imie, k.nazwisko
ORDER BY suma DESC
LIMIT 1;
```
**7.2 Klient i fryzjer o tym samym imieniu** (alfabetycznie po imionach):
```sql
SELECT DISTINCT k.id_klienta, k.imie, k.nazwisko
FROM wizyty w
JOIN klienci k ON w.id_klienta = k.id_klienta
JOIN fryzjerzy f ON w.id_fryzjera = f.id_fryzjera
WHERE k.imie = f.imie
ORDER BY k.imie;
```
**7.3 Suma rabatów emerytów (10:00–12:00 włącznie):**
```sql
SELECT SUM(u.cena * 0.1) AS rabaty
FROM wizyty w
JOIN klienci k ON w.id_klienta = k.id_klienta
JOIN uslugi u ON w.id_uslugi = u.id_uslugi
WHERE k.emeryt = 'TAK'
  AND TIME(w.termin) BETWEEN '10:00:00' AND '12:00:00';
```
**7.4 Fryzjerzy, którzy pracowali w kwietniu, ale nie robili strzyżenia męskiego:**
```sql
SELECT DISTINCT f.id_fryzjera, f.imie
FROM fryzjerzy f
JOIN wizyty w ON w.id_fryzjera = f.id_fryzjera
WHERE MONTH(w.termin) = 4
  AND f.id_fryzjera NOT IN (
    SELECT w2.id_fryzjera
    FROM wizyty w2
    JOIN uslugi u ON w2.id_uslugi = u.id_uslugi
    WHERE MONTH(w2.termin) = 4 AND u.nazwa = 'Strzyzenie meskie');
```
**7.5 (SQL do wpisania w arkusz):**
```sql
SELECT DISTINCT w.id_klienta
FROM wizyty w
JOIN fryzjerzy f ON w.id_fryzjera = f.id_fryzjera
JOIN salony s ON f.id_salonu = s.id_salonu
WHERE s.nazwa_salonu = 'Magnolia';
```

### 2026 czerwiec, zadanie 8. Oceny
Tabele: `uczniowie(Id_Ucznia, Plec, Id_Klasy)`, `nauczyciele(Id_Naucz, Przedmiot)`, `oceny(Id_Oceny, Id_Ucznia, Data, Ocena, Id_Naucz)` + `Kategorie(Id_Kategorii, Nazwa_Kategorii)` i pole `Id_Kategorii` w `oceny`.

**8.1 Średnia z matematyki wg płci:**
```sql
SELECT u.Plec, ROUND(AVG(o.Ocena), 2) AS srednia
FROM oceny o
JOIN uczniowie u ON o.Id_Ucznia = u.Id_Ucznia
JOIN nauczyciele n ON o.Id_Naucz = n.Id_Naucz
WHERE n.Przedmiot = 'matematyka'
GROUP BY u.Plec;
```
**8.2 Nauczyciele bez jedynki w grudniu 2023:**
```sql
SELECT Id_Naucz FROM nauczyciele
WHERE Id_Naucz NOT IN (
  SELECT Id_Naucz FROM oceny
  WHERE Ocena = 1 AND Data BETWEEN '2023-12-01' AND '2023-12-31');
```
**8.3** Excel: kolumna `=MIESIĄC(Data)`, tabela przestawna: Wiersze = miesiąc, Kolumny = Ocena, Wartości = Licznik z Id_Oceny. W każdym wierszu znajdź najmniejszą wartość i jej ocenę (formatowanie warunkowe albo `MIN` i `INDEKS/PODAJ.POZYCJĘ`). Zwróć uwagę, czy ocena, której nie było wcale, ma się liczyć. W treści chodzi o ocenę „wystawioną”, więc raczej pomijamy zera.

**8.4 Liczba ocen w kategoriach (SQL):**
```sql
SELECT k.Nazwa_Kategorii, COUNT(*) AS liczba
FROM Oceny o
JOIN Kategorie k ON o.Id_Kategorii = k.Id_Kategorii
GROUP BY k.Id_Kategorii, k.Nazwa_Kategorii;
```
**8.5 Uczeń z największą liczbą szóstek ze sprawdzianów (SQL):**
```sql
SELECT o.Id_Ucznia, COUNT(*) AS szostki
FROM Oceny o
JOIN Kategorie k ON o.Id_Kategorii = k.Id_Kategorii
WHERE o.Ocena = 6 AND k.Nazwa_Kategorii = 'sprawdzian'
GROUP BY o.Id_Ucznia
ORDER BY szostki DESC
LIMIT 1;
```

### 2026 maj, zadanie 8. Sieć sklepów
Tabele: `klienci(IdKlienta, Imie, Nazwisko, Plec)`, `transakcje(IdTransakcji, DataTransakcji, IdKlienta, IdSklepu, IdSprzedawcy)`, `opis_transakcji(IdTransakcji, IdProduktu, Cena, Liczba)`, plus `Produkty(IdProduktu, IdKategorii, Nazwa, Opis)` i `Kategorie(IdKategorii, NazwaKategorii)`.

**8.1 Klient z największą liczbą transakcji:**
```sql
SELECT k.Imie, k.Nazwisko, COUNT(*) AS ile
FROM transakcje t JOIN klienci k ON t.IdKlienta = k.IdKlienta
GROUP BY k.IdKlienta, k.Imie, k.Nazwisko
ORDER BY ile DESC LIMIT 1;
```
**8.2 Klienci, którzy niczego nie kupili (wg płci):**
```sql
SELECT k.Plec, COUNT(*) AS ile
FROM klienci k LEFT JOIN transakcje t ON k.IdKlienta = t.IdKlienta
WHERE t.IdTransakcji IS NULL
GROUP BY k.Plec;
```
**8.3 Kasy samoobsługowe** (pole `IdSprzedawcy` puste):
```sql
SELECT COUNT(DISTINCT t.IdSklepu) AS sklepy, SUM(o.Cena * o.Liczba) AS suma
FROM transakcje t JOIN opis_transakcji o ON t.IdTransakcji = o.IdTransakcji
WHERE t.IdSprzedawcy IS NULL;
```
**8.4 Sprzedawca w największej liczbie różnych sklepów w jednym miesiącu** (tu data jest tekstem `dd.mm.rrrr`, więc miesiąc to znaki 4–5, a w Excelu `=MIESIĄC(B2)`):
```sql
SELECT IdSprzedawcy, SUBSTR(DataTransakcji, 4, 2) AS miesiac,
       COUNT(DISTINCT IdSklepu) AS sklepy
FROM transakcje
WHERE IdSprzedawcy IS NOT NULL
GROUP BY IdSprzedawcy, miesiac
ORDER BY sklepy DESC LIMIT 1;
```
**8.5 Produkty spożywcze z opisem „do ekspresu kolbowego”, które zostały kupione:**
```sql
SELECT DISTINCT p.IdProduktu, p.Nazwa
FROM Produkty p
JOIN Kategorie k ON p.IdKategorii = k.IdKategorii
JOIN opis_transakcji o ON o.IdProduktu = p.IdProduktu
WHERE k.NazwaKategorii = 'spozywcze'
  AND p.Opis LIKE '%do ekspresu kolbowego%';
```

---

## C. Co z tego wynika na próbną

- **Zawsze jest zadanie na arkusz z danymi** (fotowoltaika, staw, recykling): kolumny pomocnicze, `JEŻELI`, tabela przestawna i **wykres z opisem**. Wykres to osobne punkty: tytuł, opisy osi, legenda, właściwy typ.
- **Zawsze jest zadanie z kilkoma tabelami:** `JOIN`, `GROUP BY`, `ORDER BY ... LIMIT 1`, `NOT IN`, `LEFT JOIN ... IS NULL`, `COUNT(DISTINCT ...)`, `LIKE`.
- **Symulacje dzień po dniu** (stan konta, magazyn, rzęsa): jedna kolumna na stan, a wzór bierze wartość z poprzedniego wiersza.
- W poleceniu zawsze jest **kontrola** (np. 162,68 kWh, 25,79%, 78,634 kWh). Sprawdź ją, zanim przejdziesz dalej.

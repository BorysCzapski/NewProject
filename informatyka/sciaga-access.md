# Ściąga: Access i SQL na maturę z informatyki

Zapytania z pliku `zadania-z-arkuszy.md` są pisane pod MySQL. Tu masz, co zmienić w Accessie.

## 1. Import danych (najczęstsze miejsce na błędy)
1. **Dane zewnętrzne → Nowe źródło danych → Z pliku → Plik tekstowy** → „Importuj dane źródłowe do nowej tabeli”.
2. Wybierz **Rozdzielany**, separator **Tabulator**, zaznacz **Pierwszy wiersz zawiera nazwy pól**.
3. W kolejnym oknie **ustaw typy pól**: identyfikatory = Liczba całkowita lub Krótki tekst (zgodnie z danymi), ceny = Liczba (podwójna precyzja), daty = Data/godzina. Jeśli polskie znaki lub przecinki dziesiętne się psują, kliknij **Zaawansowane** i ustaw kodowanie oraz symbol dziesiętny `,`.
4. **Klucz podstawowy:** wybierz własne pole (np. `id_klienta`) albo „Bez klucza podstawowego”.
5. Powiązania: **Narzędzia bazy danych → Relacje**, przeciągnij pole z jednej tabeli na odpowiadające pole w drugiej.
6. Zapisz bazę jako `.accdb` w folderze z numerem PESEL (zgodnie z poleceniem).

## 2. Wpisywanie zapytań
- **Tworzenie → Projekt zapytania** → zamknij okno wyboru tabel → prawy klawisz na pasku → **Widok SQL**. Wpisz zapytanie → **Uruchom** (wykrzyknik).
- W Accessie każde zapytanie to **jedna instrukcja**, kończysz średnikiem.
- Wynik skopiuj do pliku `.txt` albo do wyniku zadania (zaznacz wiersze → Ctrl+C).

## 3. Różnice Access vs MySQL (to jest najważniejsze)
| Co | MySQL | Access |
|---|---|---|
| Pierwszy wynik | `LIMIT 1` | `SELECT TOP 1 ...` (przed polami) |
| Wildcard w `LIKE` | `'%tekst%'` | `"*tekst*"` (w trybie ANSI-92: `%`) |
| `COUNT(DISTINCT x)` | działa | **nie działa**, użyj podzapytania: `SELECT COUNT(*) FROM (SELECT DISTINCT x FROM t)` |
| Warunek | `CASE WHEN` | `IIf(warunek; a; b)` |
| Miesiąc, rok | `MONTH(d)`, `YEAR(d)` | `Month(d)`, `Year(d)` (to samo) |
| Godzina | `TIME(d)` | `Hour(d)`, `Minute(d)` |
| Data literalnie | `'2023-12-01'` | `#2023-12-01#` |
| Kilka `JOIN` | bez nawiasów | **nawiasy**: `FROM (a INNER JOIN b ON ...) INNER JOIN c ON ...` |
| Tekst | `'tekst'` | `"tekst"` lub `'tekst'` |
| Znaki | `SUBSTR(x;4;2)` | `Mid(x;4;2)`, `Left`, `Right`, `Len` |

Jeśli przecinek między argumentami funkcji daje błąd, spróbuj średnika (zależy od ustawień regionalnych).

**TOP i remisy:** `TOP 1` przy remisie zwraca wszystkie równe wiersze. To czasem pomaga, czasem przeszkadza. Zawsze dodaj `ORDER BY`.

## 4. Szablony zapytań
**Suma / liczba / średnia z grupowaniem**
```sql
SELECT k.imie, k.nazwisko, Sum(u.cena) AS suma
FROM (wizyty AS w INNER JOIN klienci AS k ON w.id_klienta = k.id_klienta)
     INNER JOIN uslugi AS u ON w.id_uslugi = u.id_uslugi
GROUP BY k.id_klienta, k.imie, k.nazwisko
ORDER BY Sum(u.cena) DESC;
```
Dla jednego rekordu: `SELECT TOP 1 ... ORDER BY ... DESC`.

**Najwięcej / najmniej**
`SELECT TOP 1 ... ORDER BY Count(*) DESC` (najwięcej), `... ASC` (najmniej).

**Brak powiązanych rekordów (NOT IN lub LEFT JOIN)**
```sql
SELECT Id_Naucz FROM nauczyciele
WHERE Id_Naucz NOT IN (SELECT Id_Naucz FROM oceny
  WHERE Ocena = 1 AND Data BETWEEN #2023-12-01# AND #2023-12-31#);
```
```sql
SELECT k.Plec, Count(*) AS ile
FROM klienci AS k LEFT JOIN transakcje AS t ON k.IdKlienta = t.IdKlienta
WHERE t.IdTransakcji IS NULL
GROUP BY k.Plec;
```

**Unikalne wartości**
`SELECT DISTINCT w.id_klienta FROM ...`

**Wyszukiwanie po fragmencie tekstu**
`WHERE p.Opis LIKE "*do ekspresu kolbowego*"`

**Godziny i miesiące**
- Wizyty między 10:00 a 12:00 włącznie: `WHERE Hour(w.termin) >= 10 AND (Hour(w.termin) < 12 OR (Hour(w.termin) = 12 AND Minute(w.termin) = 0))`
- Wizyty w kwietniu: `WHERE Month(w.termin) = 4`

**Pole obliczane**
`SELECT Sum(o.Cena * o.Liczba) AS suma FROM ...`

**Liczba różnych sklepów** (zamiast `COUNT(DISTINCT`):
```sql
SELECT Count(*) AS sklepy
FROM (SELECT DISTINCT IdSklepu FROM transakcje WHERE IdSprzedawcy IS NULL);
```

**Różne sklepy na sprzedawcę i miesiąc** (zamiast `COUNT(DISTINCT`), najpierw zapytanie pomocnicze (np. `q_pary`):
```sql
SELECT DISTINCT IdSprzedawcy, Month(DataTransakcji) AS miesiac, IdSklepu
FROM transakcje WHERE IdSprzedawcy IS NOT NULL;
```
potem
```sql
SELECT TOP 1 IdSprzedawcy, miesiac, Count(*) AS sklepy
FROM q_pary
GROUP BY IdSprzedawcy, miesiac
ORDER BY Count(*) DESC;
```
(daty `dd.mm.rrrr` muszą być zaimportowane jako Data/godzina, wtedy `Month()` zadziała).

## 5. W kreatorze (bez pisania SQL)
- Wiersz **Podsumowanie** (Σ w menu Projekt) daje `GROUP BY`, `Sum`, `Count`, `Avg`, `Max`, `Min`.
- Wiersz **Kryteria**: `"Kraków"`, `>100`, `Like "Kr*"`, `Is Null`, `Between #2023-12-01# And #2023-12-31#`.
- Pole obliczane: w pustej kolumnie wpisz `wartosc: [Cena]*[Liczba]`.

## 6. Typowe pułapki
- Złe typy po imporcie: liczby jako tekst (sortowanie „1, 10, 2”) i daty jako tekst. Sprawdź w widoku projektu tabeli.
- Zapomniane `GROUP BY` przy każdym polu niebędącym funkcją agregującą.
- `DISTINCT` pominięte tam, gdzie klient albo produkt może się powtarzać.
- Wieloktrotne `JOIN` bez nawiasów (Access zgłasza błąd składni).
- Nie nadpisuj danych. Zapytania zapisz pod czytelnymi nazwami (np. `zad_7_1`).
- Na maturze wynik zapytania SQL zapisujesz tak, jak podaje polecenie, a gdy ma to być samo zapytanie, wpisujesz jego treść do arkusza.

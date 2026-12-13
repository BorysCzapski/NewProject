# Ściąga na poniedziałek rano (15 minut przed maturą z infy)

Krótko, tylko to, na czym **Ty** się myliłeś w tym tygodniu. Pełne ściągi: [sciaga-excel.md](sciaga-excel.md), [sciaga-access.md](sciaga-access.md), [python-od-zera.md](python-od-zera.md).

## Kolejność na maturze
1. Excel → 2. Access → 3. **pierwsze łatwe podpunkty** z każdego zadania z Pythona → 4. kartka (rekurencja, systemy, P/F) → 5. reszta.
Każdy plik (`.xlsx`, `.accdb`, `.py`, `wyniki….txt`) zapisuj **od razu** w folderze z PESEL-em. Bez pliku z kodem = 0 pkt.

## Excel: Twoje pułapki
- „I” w warunku to **`ORAZ(a;b)`**, a nie `&` (`&` skleja tekst).
- Parametr (np. dzienna dostawa) w **jednej komórce** `$J$1`. Nigdy nie wpisuj liczby na sztywno w formułę.
- Symulacja stanu: **pierwszy wiersz też liczony formułą** z parametrem (Recykling: brak `E2` z `$J$1`).
- Stan nie może spaść poniżej 0: `=MAX(stan-$J$1;0)`. Gałąź „w przeciwnym razie” daje **0**, a nie poprzedni stan.
- Kolejność zdarzeń z polecenia (Staw): najpierw odejmij to, co ubywa, **potem** pomnóż przez wzrost.
- Godzina z czasu: `GODZINA(B2)`, różnica w godzinach `=(C2-B2)*24`.
- Zestawienie miesięczne: tabela przestawna, w Wierszach `MIESIĄC` (kolumna pomocnicza albo Grupuj → Miesiące).
- Wykres: **tytuł, tytuły osi, legenda** (za każdą rzecz są punkty).
- Zanim policzysz resztę, porównaj z **wartością kontrolną** z polecenia.

## Access: Twoje pułapki
- Import: tabulator, „pierwszy wiersz to nazwy pól”, przecinek dziesiętny, daty jako **Data/godzina**. Sprawdź liczbę rekordów.
- W kreatorze: dodaj **tylko potrzebne tabele**. Każda dodatkowa tabela mnoży wiersze.
- Kryterium na polu, które nie ma być pokazane ani zliczane: osobna kolumna z **„Gdzie”** w Podsumowaniu, a nie w kolumnie z „Policz”.
- Puste pole: **`Is Null`** / `Is Not Null`, a nie `=""`.
- Fragment tekstu: `Like "*tekst*"` (gwiazdki, nie `?` i nie `%`).
- „Kto **nie** …”: **`NOT IN (podzapytanie)`** albo `LEFT JOIN … WHERE … Is Null`. Nie łącz dwóch kwerend przecinkiem w `FROM` (to iloczyn kartezjański).
- Brak `COUNT(DISTINCT)` → najpierw kwerenda z `SELECT DISTINCT`, potem `Count(*)` na niej (q_pary).
- Kilka `JOIN` → **nawiasy**. Najwięcej/najmniej → `TOP 1` + `ORDER BY`.
- Wynik za mały? **Zgubiony rekord** (Fryzjerzy: brakowało klientki K009). Sprawdź warunki i złączenia.
- Godziny 10:00–12:00 **włącznie**: pamiętaj o 12:00, ale nie o 12:30.

## Python: Twój szablon i pułapki
```python
liczby = []
with open("plik_przyklad.txt") as f:
    for linia in f:
        linia = linia.strip()        # przypisz wynik!
        liczby.append(int(linia))    # int(), bo inaczej to napis

with open("wyniki2_2.txt", "w") as w:
    w.write(str(wynik) + "\n")
```
- Uruchamiaj skrypt **Run (Shift+F10)**, nie w konsoli. Plik z danymi musi być w **folderze projektu**.
- Najpierw plik `_przyklad`, porównaj z odpowiedzią z treści, dopiero potem właściwy plik.
- Ostatnie `k` cyfr: `n % 10**k`. Bez ostatnich `k` cyfr: `n // 10**k`. Liczba cyfr: `len(str(n))` (jeśli wolno) albo pętla `while t > 0: t //= 10`.
- Indeksy od **0**. Patrzysz na `dane[i+1]` → `range(len(dane)-1)`.
- `and` / `or` razem → **nawiasy**. Przy `or` najpierw warunek, który chroni przed wyjściem poza listę: `(i+9 == len(dane) or not dane[i+9].isdigit())`.
- Wyjście z pętli to **`break`** (`continue` tylko przeskakuje obrót).
- Lista/licznik dla każdego elementu osobno → **zeruj na początku pętli**.
- Zliczanie cyfr: `ile = [0]*10`, `ile[int(c)] += 1`. Różne cyfry = liczba pól `!= 0`.
- Najlepszy element: równoległe listy, potem `lista_liczb[lista_wynikow.index(max(lista_wynikow))]`. Może być **kilka** najlepszych → pętla i `==`.
- Klejenie listy znaków w napis: `"".join(lista)`.

## Kartka
- **Rekurencja**: tabelka (argumenty → `k` → co zwraca), od najgłębszego wywołania w górę. Po 1. przykładzie **szukaj wzoru** (2025: f(a, b) = a·b, liczba dodawań = suma cyfr b). Każde wywołanie ma **swoje** zmienne.
- Liczba wywołań: wlicz też wywołanie bazowe.
- **GIF**: 256 kolorów, przezroczystość, animacje. **PNG**: bezstratny, przezroczystość, miliony kolorów. **JPG**: stratny, bez przezroczystości.
- Systemy: zamiana przez kolejne dzielenie z resztą, dodawanie pisemne z przeniesieniem przy podstawie (w trójkowym 2 + 1 = 10).

## Na koniec
Próbna to trening. Jeśli coś nie wychodzi przez 10 minut, **zapisz, co masz, i idź dalej**. Za część rozwiązania też są punkty. Dasz radę 💪

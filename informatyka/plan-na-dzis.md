# Plan na dziś: Excel + Access (ok. 90 minut)

Ściągi: [sciaga-excel.md](sciaga-excel.md), [sciaga-access.md](sciaga-access.md). Rozwiązania i kontrole: [zadania-z-arkuszy.md](zadania-z-arkuszy.md).

Do robienia potrzebujesz plików z danymi z płyty/strony CKE (`fotowoltaika.txt`, `staw.txt`, `dostawy.txt`, tabele fryzjerów itd.). W PDF-ach ich nie ma.

## Blok 1: Excel (ok. 55 min)
| Czas | Zadanie | Na co uważać |
|---|---|---|
| 25 min | **2025 czerwiec, zad. 6 Fotowoltaika** (6.1 do 6.4) | kontrola 162,68 kWh w styczniu; w 6.3 zaokrąglenie godzin w dół, tabela przestawna i wykres liniowy z opisem; w 6.4 kontrola 78,634 |
| 15 min | **2026 maj, zad. 7.1 i 7.2 Staw** | pomocnicza kolumna miesiąca; ciąg dni bez opadów liczony w obrębie miesiąca |
| 15 min | **2026 czerwiec, zad. 7 Recykling** | 7.1 do 7.3 z tabeli przestawnej; 7.4 i 7.5 jako symulacja magazynu z parametrem w jednej komórce |

Zadania 7.3 i 7.4 ze Stawu (rzęsa) masz już policzone w pliku z rozwiązaniami: 14 sierpnia 2023 i 94 amury. Zrób je w Excelu tylko, jeśli zostanie czas. Warto sprawdzić, czy ci wychodzi to samo.

## Blok 2: Access (ok. 35 min)
1. **Zaimportuj** 4 pliki z fryzjerami (5 min). Typy pól, klucze, relacje wg ściągi.
2. **2025 czerwiec, zad. 7 Fryzjerzy** 7.1 do 7.4 jako zapytania w Accessie (20 min). Pamiętaj: `TOP 1`, nawiasy przy wielu `JOIN`, `Hour()` zamiast `TIME()`, brak `COUNT(DISTINCT)`.
3. **7.5** napisz jako SQL (5 min). Zapytanie jest już w pliku z rozwiązaniami. Spróbuj najpierw z głowy, potem sprawdź.
4. Jeśli zostanie czas: **2026 czerwiec, zad. 8 Oceny**.

## Po zrobieniu
- Zapisz, co poszło wolno i dlaczego (pierwsze 5 minut idzie zwykle na import i typy danych).
- Na próbnej: najpierw kontrola z polecenia, potem reszta. Zapis pliku na koniec i w trakcie.

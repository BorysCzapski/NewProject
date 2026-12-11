# Python od zera pod maturę z informatyki

Cel na weekend: nie „umieć programować”, tylko **zrobić łatwe podpunkty z plików**, które dają dużo punktów: wczytać plik, przejść pętlą, policzyć, zapisać wynik. To wystarczy na ok. połowę punktów z zadań programistycznych.

Pliki z danymi (`liczby1.txt`, `dane.txt` itd.) masz w folderze z załącznikami do arkusza. Program `.py` zapisuj **w tym samym folderze**, wtedy nie musisz podawać ścieżek.

---

## 0. Instalacja (10 min)
1. Wejdź na python.org → Downloads → pobierz Pythona dla Windows.
2. W instalatorze **zaznacz „Add python.exe to PATH”**, potem Install Now.
3. Uruchom **IDLE** (z menu Start). File → New File. Piszesz kod, zapisujesz (Ctrl+S) jako `zad2_2.py` w folderze z danymi, uruchamiasz **F5**. Wynik pojawia się w drugim oknie.

---

## 1. Podstawy w 15 minut
```python
x = 5                 # zmienna
s = "abc"             # napis (tekst)
print(x, s)           # wypisanie

if x > 3:             # warunek, WCIĘCIE (4 spacje) jest obowiązkowe
    print("duże")
elif x == 3:          # == to porównanie, = to przypisanie
    print("trzy")
else:
    print("małe")

for i in range(5):    # i = 0, 1, 2, 3, 4
    print(i)

while x > 0:          # pętla dopóki
    x = x - 1
```
Działania: `+ - *`, `/` (dzielenie z ułamkiem), `//` (dzielenie całkowite), `%` (reszta), `**` (potęga).
`17 // 5 = 3`, `17 % 5 = 2`, `n % 10` = ostatnia cyfra, `n // 10` = liczba bez ostatniej cyfry.

---

## 2. Szablon zadania z pliku (to jest 80% matury)
```python
licznik = 0
with open("liczby1.txt") as plik:      # otwórz plik
    for linia in plik:                  # każda linia po kolei
        linia = linia.strip()           # usuń znak końca linii (ZAWSZE)
        n = int(linia)                  # zamień tekst na liczbę
        if WARUNEK:                     # np. n % 2 == 0
            licznik += 1

print(licznik)
with open("wyniki2_2.txt", "w") as wynik:   # zapis odpowiedzi do pliku
    print(licznik, file=wynik)
```
Kilka liczb w jednej linii (rozdzielone spacją/tabulatorem):
```python
a, b = linia.split()      # dwa elementy
a, b = int(a), int(b)
```
Cały plik jako jeden napis (gdy plik to jeden długi ciąg znaków):
```python
napis = open("dane.txt").read().strip()
```

---

## 3. Napisy (tekst)
| Co | Kod | Wynik dla `s = "123456"` |
|---|---|---|
| długość | `len(s)` | 6 |
| znak nr i (od 0) | `s[0]`, `s[-1]` | `"1"`, `"6"` |
| fragment | `s[:3]`, `s[3:]`, `s[1:4]` | `"123"`, `"456"`, `"234"` |
| odwrócenie | `s[::-1]` | `"654321"` |
| tekst ↔ liczba | `int("0049")`, `str(49)` | 49, `"49"` |
| czy cyfra | `"7".isdigit()` | True |
| zaczyna się od | `s.startswith("12")` | True |
| ile razy znak | `s.count("1")` | 1 |
| różne znaki | `len(set(s))` | 6 |
| czy zawiera | `"34" in s` | True |
| po kolei znaki | `for znak in s:` | |

Palindrom: `s == s[::-1]`.

---

## 4. Liczby: gotowe kawałki
```python
from math import gcd          # NWD: gcd(34, 87) = 1
# suma cyfr
def suma_cyfr(n):
    s = 0
    while n > 0:
        s += n % 10
        n //= 10
    return s
# czy pierwsza
def pierwsza(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True
# systemy liczbowe
int("1011", 2)       # z dwójkowego na dziesiętny = 11
int("21102", 3)      # z trójkowego = 200
bin(11)[2:]          # na dwójkowy: "1011"
def na_system(n, p):            # dowolna podstawa p (2..10)
    if n == 0:
        return "0"
    w = ""
    while n > 0:
        w = str(n % p) + w
        n //= p
    return w
```

## 5. Szukanie najlepszego / zliczanie
```python
najw = None
for ...:
    if najw is None or wartosc > najw:
        najw = wartosc
        co = element               # zapamiętaj, czego dotyczy
```
Zliczanie cyfr 0–9:
```python
ile = [0] * 10           # lista 10 zer
for znak in napis:
    if znak.isdigit():
        ile[int(znak)] += 1
m = max(ile)
print(ile.index(m), m)   # cyfra i liczba wystąpień
```

---

## 6. Rozwiązane zadania z arkusza czerwiec 2025 (przepisz je SAM, nie kopiuj)

### 2.1 (na kartce): cięcie na połowę bez napisów
```python
def ciecie(k):
    d = 0                # liczba cyfr
    t = k
    while t > 0:
        d += 1
        t //= 10
    p = 1                # p = 10 do potęgi d/2
    for i in range(d // 2):
        p *= 10
    a = k // p
    b = k % p
    return a, b
# ciecie(123456) -> (123, 456), ciecie(120056) -> (120, 56)
```

### 2.2 Połowicznie względnie pierwsze
```python
from math import gcd
licznik = 0
with open("liczby1.txt") as plik:
    for linia in plik:
        s = linia.strip()
        h = len(s) // 2
        a = int(s[:h])
        b = int(s[h:])          # int("095") = 95, zera z przodu znikają
        if gcd(a, b) == 1:
            licznik += 1
print(licznik)                  # dla liczby1_przyklad.txt ma wyjść 28
with open("wyniki2_2.txt", "w") as w:
    print(licznik, file=w)
```

### 2.3 Stopień Kaprekara
```python
def stopien(n):
    s = str(n * n)
    c = 0
    for i in range(1, len(s)):          # wszystkie miejsca cięcia
        if int(s[:i]) + int(s[i:]) <= n:
            c += 1
    return c

najw = -1
liczba = 0
with open("liczby2.txt") as plik:
    for linia in plik:
        n = int(linia.strip())
        st = stopien(n)
        if st > najw:
            najw = st
            liczba = n
print(najw, liczba)                     # dla przykładu: 2 i 2168
```
Kontrola: `stopien(89) = 0`, `stopien(2757) = 2`.

### 3.1–3.4 Ukryte numery
Najpierw funkcja, która wyciąga wszystkie liczby z napisu (ciągi cyfr):
```python
def liczby(napis):
    wynik = []
    akt = ""
    for znak in napis:
        if znak.isdigit():
            akt += znak
        else:
            if akt != "":
                wynik.append(akt)
            akt = ""
    if akt != "":                 # liczba na samym końcu napisu
        wynik.append(akt)
    return wynik                  # lista NAPISÓW, np. ["356", "4", "245"]

napis = open("dane.txt").read().strip()
L = liczby(napis)

# 3.1 ile liczb zaczyna się od 50
print(sum(1 for x in L if x.startswith("50")))      # przykład: 2

# 3.2 najczęstsza cyfra w pliku
ile = [0] * 10
for znak in napis:
    if znak.isdigit():
        ile[int(znak)] += 1
print(ile.index(max(ile)), max(ile))                # przykład: 0 17

# 3.3 numery telefonów (9 cyfr) zaczynające się od 5
tel = [x for x in L if len(x) == 9]
for x in tel:
    if x[0] == "5":
        print(x)                                    # przykład: 577050221

# 3.4 numery z najmniejszą liczbą różnych cyfr
m = min(len(set(x)) for x in tel)
for x in tel:
    if len(set(x)) == m:
        print(x)                                    # przykład: 303004411
```
Każdy wynik zapisz do swojego pliku (`wyniki3_1.txt` … `wyniki3_4.txt`) tak jak w szablonie z punktu 2.

---

## 7. Zadania na kartce (bez komputera) z 2025, z odpowiedziami
**1.1** Funkcja `f(a, b)` to po prostu **a · b** (buduje iloczyn cyfra po cyfrze liczby b). f(42, 2) = **84**, f(4, 125) = **500**, f(103, 104) = **10712**.
**1.2** f wywołuje się raz na każdą cyfrę b plus raz dla b = 0: 9 cyfr + 1 = **10**.
**1.3** `w ← w + a` wykonuje się tyle razy, ile wynosi **suma cyfr b**: a) 1000 → **1**, b) 1234 → **10**.
**4** GIF w 16 mln kolorów: **F** (GIF ma max 256 kolorów). JPG używa kompresji: **P**. JPG ma przezroczystość: **F** (ma ją PNG i GIF).
**5** Dodawanie w trójkowym: brakujące cyfry to **1** w górnej liczbie, a wynik to **110221** (puste kratki: 0, 2, 1).

Jak śledzić rekurencję na kartce: rozpisz wywołania od góry w tabelce (argumenty → co zwraca), zacznij od najgłębszego (b = 0) i wracaj w górę.

---

## 8. Teoria na P/F (krótko)
- **GIF**: max 256 kolorów, przezroczystość, animacje, bezstratny. **PNG**: bezstratny, przezroczystość, miliony kolorów. **JPG**: kompresja **stratna**, brak przezroczystości. **BMP**: zwykle bez kompresji.
- **Sieci**: DNS zamienia nazwę domeny na adres IP. DHCP przydziela adresy IP automatycznie. HTTP port 80, HTTPS 443 (szyfrowany). Adres IPv4 to 32 bity (4 liczby 0–255), IPv6 to 128 bitów.
- **Jednostki**: 1 bajt = 8 bitów, 1 KiB = 1024 B.
- **Systemy liczbowe**: dwójkowy, ósemkowy (3 bity = 1 cyfra), szesnastkowy (4 bity = 1 cyfra, A=10 … F=15).
- **Złożoność**: wyszukiwanie binarne O(log n), liniowe O(n), sortowanie bąbelkowe O(n²), sortowanie przez scalanie O(n log n).

---

## 9. Pułapki
- `int(linia)` bez `.strip()` czasem działa, ale przy `split()` i porównaniach napisów **zawsze** rób `strip()`.
- `"10" < "9"` jest prawdą dla napisów! Porównuj liczby po `int()`.
- Wcięcia: wszystko „w środku” `if`/`for` musi być przesunięte o 4 spacje.
- Najpierw sprawdź program na pliku `_przyklad.txt` i porównaj z odpowiedzią z treści, dopiero potem odpal na właściwym pliku.
- Nie wiesz, jak całe zadanie? Zrób część (np. tylko wczytanie i jeden warunek). Zapisz plik z kodem, bo **bez pliku z kodem jest 0 punktów** nawet przy dobrej odpowiedzi.

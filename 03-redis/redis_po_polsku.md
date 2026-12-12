---
marp: true
theme: default
paginate: true
size: 16:9
---

<!--
_class: lead invert
_paginate: false
-->

# Wprowadzenie do Redis
## Wydajny magazyn danych przechowywanych w pamięci

**Przedmiot:** Bazy danych NoSQL  

---

# Czym jest Redis?

* **RE**mote **DI**ctionary **S**erver
* Otwarty magazyn struktur danych przechowywanych **w pamięci operacyjnej**
* Działa głównie w pamięci **RAM**, zapewniając bardzo szybki odczyt i zapis danych
* Pełni funkcję **bazy danych** i **pamięci podręcznej**
* Model danych: **klucz-wartość**

---

# Przechowywanie danych na dysku a przechowywanie w pamięci

| Cecha | Relacyjne i dokumentowe bazy danych (PostgreSQL, MongoDB) | Magazyny danych w pamięci (Redis) |
| :--- | :--- | :--- |
| **Podstawowy nośnik danych** | Dysk (NVMe / SSD / HDD) | **RAM** |
| **Opóźnienie** | Milisekundy ($\approx 1 - 10\text{ ms}$) | **Poniżej milisekundy** ($\approx 100 - 500\text{ }\mu\text{s}$) |
| **Przepustowość** | Tysiące operacji na sekundę | **Ponad 100 000 operacji na sekundę** na rdzeń |
| **Trwałość danych** | Domyślnie trwałe | Ulotne (wymagają zapisywania migawek) |

---

# Najważniejsze zastosowania

* **Warstwa pamięci podręcznej:** Przyspieszanie zapytań do bazy danych przez przechowywanie najczęściej używanych danych w pamięci RAM.
* **Zarządzanie sesjami:** Przechowywanie tokenów sesji użytkowników z automatycznym usuwaniem po upływie określonego czasu (TTL).
* **Rankingi w czasie rzeczywistym:** Błyskawiczne porządkowanie wyników za pomocą zbiorów sortowanych.
* **Kolejki komunikatów:** Obsługa zadań wykonywanych w tle (Pub/Sub, listy, strumienie).
* **Ograniczanie liczby żądań:** Kontrolowanie częstotliwości zapytań do API za pomocą liczników atomowych.

---

# Architektura klucz-wartość

Redis **nie używa tabel, wierszy ani kolekcji**. Wszystkie dane przechowuje w postaci par **klucz-wartość**.

- **Klucze:** Zawsze są ciągami znaków (np. `"user:1001:email"`).
- **Wartości:** Mogą przechowywać różne, wyspecjalizowane struktury danych.

```text
       KEY                         VALUE
+------------------+       +-------------------+
| "user:1001:name" |  ---> | "John Doe"        |
+------------------+       +-------------------+
| "user:1001:jobs" |  ---> | ["task1", "task2"]|
+------------------+       +-------------------+
```

---

# Konwencja nazewnictwa kluczy

Klucze są przechowywane w jednej płaskiej przestrzeni nazw. Dwukropków (:) używamy do tworzenia logicznych grup nazw.

Standardowy schemat: `zasób : identyfikator : atrybut`

- `user:1001:profile` $\rightarrow$ Dane profilowe użytkownika 1001
- `product:550:stock` $\rightarrow$ Liczba sztuk produktu 550 w magazynie
- `session:xyz987:ttl` $\rightarrow$ Token sesji uwierzytelniającej

> _Zaleta interfejsu graficznego: Narzędzia wizualne (np. Database Client w VS Code) automatycznie interpretują dwukropki i tworzą z nich wirtualne, rozwijane foldery!_

---

# Podstawowe struktury danych

* `Strings` (ciągi znaków): Zwykły tekst, liczby lub obiekty w postaci tekstowej (maks. 512 MB).
* `Hashes` (skróty): Mapy pól i wartości, które pozwalają reprezentować obiekty.
* `Lists` (listy): Listy ciągów znaków uporządkowane według kolejności dodawania, idealne do tworzenia kolejek.
* `Sets` (zbiory): Nieuporządkowane kolekcje unikalnych elementów (automatycznie usuwają duplikaty).
* `Sorted Sets (ZSets)` (zbiory sortowane): Unikalne elementy uporządkowane według wartości liczbowej.

---

# Ciągi znaków i operacje atomowe

Służą do przechowywania prostych wartości, znaczników i liczników.

```bash
# Ustawianie i pobieranie wartości
SET user:1001:email "john@example.com"
GET user:1001:email

# Licznik atomowy (zwiększanie bezpieczne wątkowo)
SET stats:pageviews 100
INCR stats:pageviews               # Wartość zmienia się na 101
INCRBY stats:pageviews 5           # Wartość zmienia się na 106
```

---

# Hashes (obiekty)

Idealne do przechowywania uporządkowanych obiektów bez konieczności zamiany ich na JSON i ponownego odczytywania z tego formatu.

```bash
# Ustawianie wielu pól w strukturze Hash
HSET user:1001 name "John Doe" email "john@example.com" role "admin"

# Pobieranie pojedynczego pola
HGET user:1001 email

# Pobieranie wszystkich pól i wartości
HGETALL user:1001

# Zwiększanie wartości liczbowej pola w strukturze Hash
HINCRBY user:1001 login_count 1
```

---

# Lists (kolejki i stosy)

Listy dwukierunkowe wykorzystywane do tworzenia kolejek FIFO i stosów LIFO.

```bash
# Dodawanie elementów na początku listy (po lewej stronie)
LPUSH queue:jobs "email_job_1"
LPUSH queue:jobs "email_job_2"

# Pobieranie elementu z końca listy (po prawej stronie) – kolejka FIFO
RPOP queue:jobs                    # Zwraca wartość "email_job_1"

# Odczytywanie zakresu elementów
LRANGE queue:jobs 0 -1
```

---

# Sets i Sorted Sets (ZSets)

```bash
# SETS: Kolekcje unikalnych elementów
SADD user:1001:tags "databases" "docker" "redis" "docker"
SMEMBERS user:1001:tags            # Zwraca "databases", "docker", "redis"

# SORTED SETS: Rankingi z wynikami punktowymi
ZADD leaderboard 85.5 "user:1001" 92.0 "user:1002" 95.0 "user:1003"

# Pobieranie 2 najlepszych graczy (z najwyższymi wynikami)
ZREVRANGE leaderboard 0 1 WITHSCORES
```

---

# Wygasanie kluczy i TTL (Time-To-Live – czas życia)

- Klucze można skonfigurować tak, aby automatycznie usuwały się po upływie określonego czasu.

- Przydaje się to do automatycznego usuwania nieaktualnych danych z pamięci podręcznej i zarządzania tymczasowymi sesjami.

```bash
# Ustawianie klucza z czasem wygaśnięcia (w sekundach)
SET session:token "abc123token" EX 60

# Dodawanie czasu wygaśnięcia do istniejącego klucza
EXPIRE session:token 30

# Sprawdzanie czasu pozostałego do usunięcia
TTL session:token                  # Zwraca liczbę pozostałych sekund (lub -2, jeśli klucz wygasł)
```

---

# Trwałość danych: jak dane z RAM przetrwają ponowne uruchomienie

Redis przechowuje dane w pamięci operacyjnej, ale zapisuje je również na dysku za pomocą dwóch mechanizmów:

**RDB (kopia zapasowa bazy Redis)**

- Kompaktowe migawki stanu pamięci z określonego momentu, zapisywane na dysku.
- Umożliwia szybkie przywrócenie danych, ale wiąże się z ryzykiem utraty zmian wprowadzonych między kolejnymi migawkami.

**AOF (plik dopisywania danych)**

- Zapisuje każde polecenie modyfikujące dane, które otrzyma serwer.
- Zapewnia większą trwałość danych. Podczas uruchamiania Redis odtwarza zapisane polecenia.

---

# Ściąga Redis

https://redis.io/tutorials/howtos/quick-start/cheat-sheet/

https://devsheets.io/sheets/redis

https://quickref.me/redis.html

---

<!--
_class: lead invert
_paginate: false
-->

# Zadania praktyczne


---

# Uruchamianie Redis

1. Sklonuj repozytorium `nosql` w programie VS Code.
2. Otwórz terminal w folderze `redis`.
3. Uruchom Redis poleceniem: `docker compose up -d`.
4. Połącz się z Redis w VS Code (użyj rozszerzenia Database Client).

   > _Pozostaw pola nazwy użytkownika i hasła puste._

---

# Zadanie 1: Podstawowe zarządzanie danymi klucz-wartość i pamięć podręczna

Sytuacja:

Tworzysz warstwę pamięci podręcznej przechowywaną w RAM dla strony internetowej o dużym ruchu. Musisz zapisywać tokeny sesji użytkowników, prowadzić liczniki wyświetleń stron oraz obsługiwać tymczasowe kody rabatowe, które automatycznie wygasają.

Wykonuj kolejno polecenia, aby wprowadzić dane do Redis i przeprowadzić wymagane operacje.

---

**Krok A: Zarządzanie sesjami użytkowników (Strings i wygasanie kluczy)**

Utwórz klucz sesji zalogowanego użytkownika i ustaw jego automatyczne wygaśnięcie po 30 sekundach, aby zasymulować zakończenie sesji.

1. Utwórz klucz sesji o wartości `user_42`.

       SET session:token:xyz987 "user_42"

2. Ustaw czas wygaśnięcia sesji na 30 sekund.

       EXPIRE session:token:xyz987 30

---

3. Sprawdź, ile sekund pozostało do wygaśnięcia klucza (TTL).

       TTL ...

4. Odczytaj wartość sesji, zanim wygaśnie.

       GET ...

---

**Krok B: Tworzenie liczników atomowych (INCR / INCRBY)**

Śledź statystyki wyświetleń stron i odwiedzin witryny w czasie rzeczywistym, korzystając z atomowych operacji zwiększania wartości.

1. Ustaw początkową wartość licznika wyświetleń strony głównej.

       SET stats:pageviews:home 100

2. Zwiększ licznik o 1 (symulacja nowej wizyty).

       INCR ...

---

3. Dodaj jednocześnie 50 wyświetleń (symulacja zbiorczej aktualizacji).

       INCRBY ...

4. Odczytaj zaktualizowaną wartość licznika.

       ...

---

**Krok C: Tymczasowe kody promocyjne (SET z EX)**

Zapisz tymczasowy kod rabatowy SUMMER2026, który daje 20% zniżki i automatycznie wygasa po 60 sekundach. Użyj jednego polecenia atomowego.

1. Utwórz klucz `promo:summer` o wartości `20_OFF`, który wygaśnie po 60 sekundach.

2. Sprawdź, czy klucz istnieje, i odczytaj jego TTL.

---

**Krok D: Sprawdzanie kluczy i porządkowanie danych**

Przećwicz sprawdzanie istniejących kluczy oraz usuwanie tych, które wygasły lub nie są już potrzebne.

1. Wyświetl wszystkie klucze pasujące do wzorca `stats:*`.

       KEYS stats:*

2. Sprawdź, czy klucz promocyjny istnieje (zwraca 1, jeśli istnieje, lub 0, jeśli nie).

       EXISTS ...

3. Ręcznie usuń klucz licznika wyświetleń strony.

       ...

---

# Zadanie 2: Podstawowe operacje na kluczach i wartościach oraz ciągach znaków

**Sytuacja:**

Przygotowujesz pamięć podręczną i magazyn ustawień przechowywane w RAM dla platformy e-learningowej. Najpierw wprowadzisz do Redis początkowe dane, a następnie wykonasz serię operacji, aby je sprawdzić, zmodyfikować i nimi zarządzać.

---

**Część 1: Przygotowanie danych (wypełnienie bazy)**

Uruchom polecenia z pliku `platform.txt`, aby przygotować zestaw danych.

**Część 2: Zadania dla studentów (polecenia do wykonania)**

Napisz i wykonaj odpowiednie polecenia Redis, aby przeprowadzić następujące operacje:

---

**A. Podstawowe pobieranie danych i odczyt wielu wartości**

1. Pobranie ustawień: Odczytaj i wyświetl nazwę strony zapisaną w kluczu `config:site_name`.

2. Odczyt całego profilu użytkownika: Pobierz wszystkie trzy atrybuty (`name`, `email` i `status`) użytkownika 101 za pomocą jednego zapytania.

---

**B. Zarządzanie TTL i czasem wygaśnięcia**

1. Sprawdzenie TTL kodu promocyjnego: Sprawdź, ile sekund pozostało do wygaśnięcia kodu `promo:code:FALL2026`.

2. Przedłużenie sesji: Użytkownik `user:101` wykonał pewną czynność. Przedłuż ważność jego aktywnego tokenu sesji `session:token:usr101_abc` o kolejne 120 sekund.

3. Utworzenie kodu resetowania hasła: Utwórz klucz `reset:code:usr101` o wartości `"883912"`, który automatycznie usunie się po 30 sekundach.

---

**C. Operacje na licznikach atomowych**

1. Zliczanie dziennych logowań: Zalogował się nowy użytkownik. Atomowo zwiększ licznik `metrics:daily_active_users` o 1.

2. Zbiorcza aktualizacja statystyk: Zaimportowano 50 nowych aktywnych użytkowników. Zwiększ wartość `metrics:daily_active_users` o 50 w jednej operacji.

3. Zarządzanie wolnymi miejscami: Student zapisał się na kurs. Zmniejsz wartość `metrics:available_course_slots` o 1.

---

**D. Aktualizacje warunkowe i porządkowanie kluczy**

1. Bezpieczna zmiana ustawień: Spróbuj ustawić `config:site_name` na `"EduCloud Pro"` tylko wtedy, gdy taki klucz jeszcze nie istnieje (nie nadpisuj obecnej konfiguracji).

2. Sprawdzenie istnienia klucza: Sprawdź, czy klucz `promo:code:FALL2026` nadal jest aktywny w systemie.

3. Ręczne porządkowanie: Usuń ręcznie ustawienie trybu konserwacji `config:maintenance_mode`.

---

# Zadanie 3: Zaawansowane struktury danych (Hashes, Lists i Sets)

**Sytuacja:**

Tworzysz zaplecze techniczne platformy e-commerce. Musisz przechowywać uporządkowane profile użytkowników (Hashes), obsługiwać zgłoszenia klientów w kolejce FIFO (Lists), a także zarządzać unikalnymi tagami produktów i kategoriami, które mogą się pokrywać (Sets).

---

**Część 1: Przygotowanie danych (wypełnienie bazy)**

Uruchom polecenia z pliku `ecommerce.txt`, aby przygotować zestaw danych.

**Część 2: Zadania dla studentów (polecenia do wykonania)**

Napisz i wykonaj odpowiednie polecenia Redis, aby przeprowadzić następujące operacje:

---

**A. Praca ze strukturami Hash (uporządkowane obiekty)**

1. Pobranie pola profilu użytkownika: Pobierz i wyświetl wyłącznie adres `email` użytkownika `user:1001`.

       HGET user:1001 email

2. Pobranie całego obiektu użytkownika: Odczytaj wszystkie pola i wartości zapisane w `user:1002` za pomocą jednego zapytania.

       HGETALL ...

3. Aktualizacja profilu i zwiększenie wartości pola:

      - Zmień wartość pola `city` użytkownika `user:1001` na `"Wroclaw"`.

      - Zwiększ wiek (`age`) użytkownika `user:1001` o 1 rok (użyj `HINCRBY`).

4. Sprawdzenie pól struktury Hash: Wyświetl nazwy wszystkich pól zapisanych w `user:1001`, nie pobierając ich wartości.

---

**B. Praca z listami (kolejki i rejestry)**

1. Sprawdzenie kolejki: Wyświetl wszystkie oczekujące zgłoszenia znajdujące się w `support:queue`, od pierwszego do ostatniego, nie usuwając ich.

       LRANGE support:queue 0 -1

2. Obsługa elementów kolejki (FIFO): Pracownik pomocy technicznej jest gotowy do obsługi zgłoszenia. Pobierz i usuń z kolejki najstarsze zgłoszenie.

       RPOP ...

3. Dodanie pilnego zgłoszenia: Dodaj zgłoszenie o wysokim priorytecie `"ticket_104: VIP payment issue"` na koniec (po prawej stronie) listy `support:queue`, tak aby zostało obsłużone jako następne.

       RPUSH ...

---

**C. Praca ze zbiorami Sets (unikalne elementy i część wspólna)**

1. Sprawdzenie, czy tag należy do zbioru: Sprawdź, czy tag `"electronics"` znajduje się w `tags:smartphone`.

       SISMEMBER tags:smartphone "electronics"

2. Znalezienie wspólnych cech (część wspólna zbiorów): Znajdź wszystkie tagi wspólne dla laptopów i smartfonów (`tags:laptop` i `tags:smartphone`).

       SINTER ...

3. Połączenie zbiorów (suma zbiorów): Pobierz listę wszystkich unikalnych tagów z `tags:laptop` i `tags:clearance` (bez duplikatów).

4. Usunięcie tagu: Usuń tag `"sale"` ze zbioru `tags:laptop`.

---

# Zadanie 4: Rankingi i sortowanie według wyników (Sorted Sets)

**Sytuacja:**

Tworzysz moduł rankingów i dobierania graczy do rozgrywek na platformie gier online. Musisz zapisywać wyniki graczy, tworzyć globalne rankingi, na bieżąco aktualizować punkty oraz pobierać najlepszych graczy lub tych, których wyniki mieszczą się w określonym przedziale.

---

**Część 1: Przygotowanie danych (wypełnienie bazy)**

Uruchom polecenia z pliku `leaderboard.txt`, aby przygotować zestaw danych.

**Część 2: Zadania dla studentów (polecenia do wykonania)**

Napisz i wykonaj odpowiednie polecenia Redis, aby przeprowadzić następujące operacje:

---

**A. Podstawowe operacje na rankingach**

1. Pobranie 3 najsłabszych graczy: Pobierz 3 graczy z najniższymi wynikami (kolejność rosnąca) wraz z liczbą zdobytych punktów.

       ZRANGE leaderboard:global 0 2 WITHSCORES

2. Pobranie 3 najlepszych graczy (ranking): Pobierz 3 graczy z najwyższymi wynikami (kolejność malejąca) wraz z liczbą zdobytych punktów.

       ZREVRANGE leaderboard:global 0 2 WITHSCORES

3. Sprawdzenie pozycji konkretnego gracza: Znajdź miejsce `"Player_Charlie"` w globalnym rankingu (pozycja 0 oznacza gracza z najwyższym wynikiem).

       ZREVRANK ...

---

**B. Sprawdzanie wyników i filtrowanie**

1. Pobranie wyniku gracza: Odczytaj aktualną liczbę punktów gracza `"Player_Bravo"`.

       ZSCORE leaderboard:global "Player_Bravo"

2. Zliczenie graczy z określonego przedziału: Policz, ilu graczy ma od 1500 do 2500 punktów (włącznie).

       ZCOUNT ...

3. Pobranie graczy według przedziału punktowego: Wyświetl wszystkich graczy (wraz z wynikami), którzy mają od 2000 do 3500 punktów, w kolejności od najwyższego do najniższego wyniku.

       ZREVRANGEBYSCORE ...

---

**C. Aktualizacja wyników i usuwanie graczy**

1. Zwiększenie liczby punktów gracza: `"Player_Alpha"` ukończył zadanie i zdobył 400 punktów bonusowych. Zaktualizuj jego wynik atomowo za pomocą `ZINCRBY`.

2. Ponowne sprawdzenie pozycji po aktualizacji: Sprawdź nowy wynik gracza `"Player_Alpha"` i jego zaktualizowaną pozycję w globalnym rankingu.

3. Usunięcie nieaktywnego gracza: `"Player_Echo"` usunął swoje konto. Usuń go z rankingu.


# 🚗 RentalCar – system do zarządzania wypożyczalnią samochodów

> 🧩 Projekt amatorski stworzony na zaliczenie przedmiotu - protokoły sieci web
> na **III semestrze studiów informatycznych**. Aplikacja powstała w celach edukacyjnych i nie jest przeznaczona do użytku komercyjnego.

Celem projektu było praktyczne wykorzystanie:

- REST API z Express i MongoDB,
- JWT i autoryzacji po rolach,
- komunikacji w czasie rzeczywistym (Socket.IO),
- oraz integracji backendu z frontendem w React + Vite.

---

## 📚 Spis treści

- [Funkcjonalności](#-funkcjonalności)
  - [Dla użytkownika](#dla-użytkownika)
  - [Dla administratora](#dla-administratora)
- [Stos technologiczny](#-stos-technologiczny)
- [Uruchamianie](#-uruchamianie)
  - [Backend](#1-backend)
  - [Frontend](#2-frontend)
- [Autoryzacja i bezpieczeństwo](#-autoryzacja-i-bezpieczeństwo)
- [API – przegląd endpointów](#-api--przegląd-endpointów)
- [Socket.IO – realtime](#-socketio--realtime)
- [Podsumowanie](#-podsumowanie)

---

## ✨ Funkcjonalności

### Dla użytkownika

- 👤 **Rejestracja i logowanie**

  - Rejestracja konta przez REST API.
  - Logowanie z użyciem JWT, przechowywanego w ciasteczku sesyjnym (`UserSessionID`).

- 🚘 **Przeglądanie samochodów**

  - Lista wszystkich dostępnych aut.
  - Widok szczegółowy pojedynczego auta z danymi i zdjęciem.

- 📅 **Rezerwacje**

  - Składanie rezerwacji na wybrane daty.
  - Sprawdzanie konfliktów z istniejącymi rezerwacjami.
  - Automatyczne obliczanie kosztu na podstawie liczby dni.

- 📂 **Panel użytkownika**

  - Podgląd własnych rezerwacji.
  - Odświeżanie listy i statusów bez ręcznego przeładowania strony.

- 🔔 **Powiadomienia w czasie rzeczywistym**

  - Zmiana statusu rezerwacji (np. zaakceptowana/odrzucona) wysyła do użytkownika event Socket.IO.
  - Front wyświetla powiadomienia modalne / toast.

- 💬 **Chat z administratorem**

  - Użytkownik rejestruje się w Socket.IO, może wysyłać wiadomości do admina.
  - Otrzymuje odpowiedzi w czasie rzeczywistym.

- 📰 **Reklamy / ogłoszenia**
  - Backend co kilka sekund emituje tablicę ogłoszeń (`advertisement`) do wszystkich klientów.
  - Frontend wyświetla je jako kolorowe bannery reklamowe / informacje promocyjne.

---

### Dla administratora

- 👥 **Zarządzanie użytkownikami**

  - Lista użytkowników.
  - Wyszukiwarka (`/api/admin/users/search`).
  - Tworzenie, edycja i usuwanie użytkowników.

- 🚗 **Zarządzanie samochodami**

  - Dodawanie nowych aut (z uploadem zdjęć przez `multer`).
  - Edycja danych auta (np. nazwa, model, cena za dzień).
  - Usuwanie samochodów z systemu.

- 🧾 **Zarządzanie rezerwacjami**

  - Podgląd wszystkich rezerwacji (wszystkich użytkowników).
  - Zmiana statusu (np. `pending` → `confirmed` / `cancelled`).
  - Usuwanie rezerwacji.

- 📡 **Realtime**
  - Admin dołącza do pokoju `adminRoom`.
  - Odbiera wiadomości od użytkowników i może odpowiadać.
  - Zmiany statusów rezerwacji wysyłane są do konkretnych użytkowników jako eventy Socket.IO.

---

## 🧱 Stos technologiczny

**Backend**

- Node.js
- Express
- MongoDB + Mongoose
- `bcryptjs` – hashowanie haseł
- `jsonwebtoken` – JWT dla sesji
- `Socket.IO` – dwukierunkowa komunikacja w czasie rzeczywistym
- `multer` – upload plików (zdjęcia aut)
- `express-validator` – walidacja danych wejściowych
- `dotenv` – zmienne środowiskowe
- `cors` – konfiguracja CORS

**Frontend**

- Vite + React
- `react-router-dom` – routing po stronie klienta
- `axios` – komunikacja z backendem (REST)
- `socket.io-client` – połączenie z Socket.IO na backendzie
- `react-icons` – ikony
- Proste komponenty CSS / klasy utility

**Baza danych**

- MongoDB (np. MongoDB Atlas lub inny zewnętrzny URI).

---

## 🚀 Uruchamianie

### 🔧 Wymagania

- Node.js (zalecane LTS)
- npm lub yarn
- URI do bazy danych MongoDB (np. MongoDB Atlas)
- Wolne porty:
  - `5000` – backend
  - `5173` – frontend (Vite)

---

### 1️⃣ Backend

1. Przejdź do katalogu:

   ```bash
   cd backend
   npm install
   ```

2. Utwórz plik `.env` z minimalnymi zmiennymi:

   ```env
   MONGO_URI=mongodb://<uzytkownik>:<haslo>@<host>/<baza>
   JWT_SECRET=jakis_silny_klucz
   PORT=5000
   ```

3. Upewnij się, że istnieje folder `uploads/` (serwowany statycznie przez Express):

   ```bash
   mkdir -p uploads
   ```

4. Uruchom serwer:
   ```bash
   node app.js
   ```
   lub (jeśli masz skrypt):
   ```bash
   npm start
   ```

> ⚠️ Backend domyślnie akceptuje połączenia z `http://localhost:5173`.  
> Jeśli frontend działa na innym porcie – zaktualizuj ustawienia CORS w backendzie.

---

### 2️⃣ Frontend

1. Przejdź do katalogu:

   ```bash
   cd frontend
   npm install
   ```

2. Uruchom serwer deweloperski:
   ```bash
   npm run dev
   ```

> Aplikacja frontowa wysyła zapytania do `http://localhost:5000`, dlatego backend musi być uruchomiony **przed logowaniem / rezerwacjami**.

---

## 🔐 Autoryzacja i bezpieczeństwo

- Logowanie i rejestracja odbywają się przez endpointy:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- Po zalogowaniu backend:
  - generuje JWT,
  - zapisuje go w ciasteczku (`UserSessionID` lub `AdminSessionID` w zależności od roli).
- Przy wylogowaniu:
  - `POST /api/auth/logout` dodaje token do kolekcji **Blacklist** (czarna lista),
  - zablokowany token nie może zostać ponownie użyty.

Middleware **`verifycookie`**:

- sprawdza obecność ciasteczka,
- weryfikuje podpis JWT,
- sprawdza, czy token nie jest na blacklist,
- kontroluje dostęp do tras w zależności od roli (`user` / `admin`).

---

## 📡 API – przegląd endpointów

### Auth

| Metoda | Ścieżka              | Opis                                 | Rola       |
| ------ | -------------------- | ------------------------------------ | ---------- |
| POST   | `/api/auth/register` | Rejestracja użytkownika              | publiczna  |
| POST   | `/api/auth/login`    | Logowanie, wystawia JWT w ciasteczku | publiczna  |
| POST   | `/api/auth/logout`   | Czarnolistuje token                  | zalogowany |

### Cars

| Metoda | Ścieżka            | Opis                       | Rola      |
| ------ | ------------------ | -------------------------- | --------- |
| GET    | `/api/cars`        | Lista wszystkich aut       | publiczna |
| GET    | `/api/cars/:carId` | Szczegóły auta             | publiczna |
| POST   | `/api/cars`        | Dodawanie auta (z obrazem) | admin     |
| PUT    | `/api/cars/:carId` | Edycja danych auta         | admin     |
| DELETE | `/api/cars/:carId` | Usuwanie auta              | admin     |

### Reservations

| Metoda | Ścieżka                          | Opis                                      | Rola  |
| ------ | -------------------------------- | ----------------------------------------- | ----- |
| POST   | `/api/reservations`              | Rezerwacja auta przez użytkownika         | user  |
| GET    | `/api/reservations`              | Lista rezerwacji zalogowanego użytkownika | user  |
| GET    | `/api/reservations/check/:carId` | Sprawdzenie konfliktu rezerwacji          | user  |
| GET    | `/api/admin/reservations`        | Wszystkie rezerwacje                      | admin |
| PUT    | `/api/admin/reservations/:id`    | Zmiana statusu (wysyła event Socket.IO)   | admin |
| DELETE | `/api/admin/reservations/:id`    | Usuwanie rezerwacji                       | admin |

### Admin Users

| Metoda | Ścieżka                    | Opis                  | Rola  |
| ------ | -------------------------- | --------------------- | ----- |
| GET    | `/api/admin/users`         | Lista użytkowników    | admin |
| GET    | `/api/admin/users/search`  | Wyszukaj użytkowników | admin |
| POST   | `/api/admin/users`         | Tworzenie użytkownika | admin |
| PUT    | `/api/admin/users/:userId` | Edycja użytkownika    | admin |
| DELETE | `/api/admin/users/:userId` | Usuwanie użytkownika  | admin |

---

## 🔴 Socket.IO – realtime

Aplikacja wykorzystuje Socket.IO do:

1. **Ogłoszeń / reklam**

   - Backend okresowo emituje event `advertisement` z tablicą obiektów:
     - `title`
     - `content`
   - Wszyscy połączeni klienci otrzymują te ogłoszenia.
   - Front nadaje im kolory / style i wyświetla w UI jako bannery.

2. **Rejestracja klienta / admina**

   - Użytkownik po podłączeniu wywołuje np. `registerUser` z własnym ID.
   - Admin dołącza do pokoju `adminRoom`, gdzie dostaje wiadomości od użytkowników.

3. **Chat admin ↔ użytkownicy**

   - Użytkownik → admin: `sendMessageToAdmin`
   - Admin → użytkownik: `sendMessageToUser`
   - Komunikacja odbywa się po ID użytkownika lub przez pokój – w zależności od implementacji na backendzie.

4. **Aktualizacja rezerwacji**
   - Po zmianie statusu przez admina (`PUT /api/admin/reservations/:id`):
     - backend pobiera obiekt Socket.IO (`io`) przez `app.set("socketio", io)`,
     - emituje event `reservationUpdated` do konkretnego użytkownika (na podstawie jego ID).
   - Front użytkownika nasłuchuje `reservationUpdated` i pokazuje np. modal / toast z informacją.

---

## 🧾 Podsumowanie

Aplikacja **RentalCar** to przykład kompletnego projektu typu **Full Stack**,  
który łączy w sobie wszystkie kluczowe elementy nowoczesnych systemów webowych:

- **Bezpieczeństwo** (JWT, role, walidacja),
- **Komunikacja w czasie rzeczywistym** (Socket.IO),
- **Praca z bazą danych** (MongoDB + Mongoose),
- **Nowoczesny frontend** (React + Vite),
- **Upload plików i zarządzanie zasobami** (Multer, Express static).

Dzięki temu projektowi udało się zbudować spójną aplikację,  
która odwzorowuje działanie rzeczywistego systemu wypożyczalni samochodów —  
od logowania i zarządzania flotą, aż po czat i powiadomienia dla użytkowników.

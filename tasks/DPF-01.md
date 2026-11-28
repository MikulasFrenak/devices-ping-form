# DPF-01 — Formulár na odoslanie pingu zariadenia

**Ticket:** self-assigned (bez trackera), prefix `DPF`
**Type:** Feature
**Status:** done — [PR #1](https://github.com/MikulasFrenak/devices-ping-form/pull/1), closed 2026-11-28
**Branch:** `feature/DPF-01/ping-form`
**Updated by:** [DPF-02](DPF-02.md) (formát UUID sa kontroluje aj na fronte, chyby pri opustení poľa)

---

## Goal

Malá React aplikácia s formulárom (`uuid`, `battery_percent`, tlačidlo Send), ktorá pošle `POST /api/ping` a zobrazí výsledok. Všetky bonusy: TypeScript, API volanie v samostatnom súbore, komponent pre správu o úspechu alebo chybe a testy formulára aj validácie. Funguje proti API z repa `devices-ping-api`.

---

## Acceptance Criteria

**Formulár**
- [x] Pole `uuid` (text) a `battery_percent` (number), každé s `<label>`, plus tlačidlo **Send**.
- [x] Len funkčné komponenty a `useState`.
- [x] Odoslanie cez `fetch` (bez axiosu, jedna závislosť menej) na `POST {VITE_API_URL}/api/ping` s telom `{ "uuid": "string", "battery_percent": 85 }`. `battery_percent` ide ako **číslo**, nie string.

**Validácia na fronte (pred odoslaním, bez requestu pri chybe)**
- [x] `uuid` je povinné (prázdne alebo len medzery = chyba).
- [x] `battery_percent` je povinné celé číslo od 0 do 100 (prázdne, `-1`, `101`, `50.5` = chyba; `0` a `100` sú platné).
- [x] Chyba sa ukáže pri poli (`aria-invalid`, `aria-describedby`). Formulár má `noValidate`, aby správy boli naše a testovateľné, nie bublina prehliadača.

**Stavy**
- [x] Počas odosielania je tlačidlo `disabled` a text sa zmení na „Sending…“.
- [x] Po úspechu sa zobrazí presne **„Data sent successfully“**.
- [x] Pri chybe sa zobrazí chybová správa: pri 422 prvá správa z `errors` od Laravelu, pri 404 „Device not found.“, pri inom statuse všeobecná správa so statusom, pri výpadku siete „Network error, is the API running?“.
- [x] Nové odoslanie zmaže predchádzajúcu správu.

**Bonusy a ostatné**
- [x] TypeScript v `strict` móde, `npm run build` (vrátane `tsc`) bez chýb.
- [x] API volanie v `src/api/ping.ts`.
- [x] Komponent `StatusMessage` pre úspech (`role="status"`) aj chybu (`role="alert"`).
- [x] Testy nižšie prechádzajú cez `npm test`.
- [x] `npm install && npm run dev` stačí na spustenie. `.env.example` obsahuje `VITE_API_URL=http://localhost:8000`.
- [x] README podľa osnovy, vrátane poznámky o rozdiele endpointov.
- [x] Voliteľné: GitHub Actions spúšťa `lint`, `test` a `build` na každý push a PR.

---

## What was built

Vite React TS app with `validatePing()` (`src/validation.ts`), `sendPing()` + `ApiError` (`src/api/ping.ts`), `StatusMessage` and `PingForm` components, plain CSS, GitHub Actions (lint, test, build) and the README. 22 tests (Vitest + Testing Library), each step one `DPF-01` commit.

Still to do by hand: a run against the real Laravel API (success, unknown uuid, invalid uuid, API stopped).

---

## Test plan (Vitest + React Testing Library)

| # | Súbor | Test | Očakávanie |
|---|---|---|---|
| 1 | `validation.test.ts` | prázdne a medzerové uuid | chyba `uuid` |
| 2 | `validation.test.ts` | battery: prázdne, `abc`, `-1`, `101`, `50.5` (`it.each`) | chyba `battery_percent` |
| 3 | `validation.test.ts` | battery `0`, `85`, `100` s platným uuid | žiadne chyby |
| 4 | `ping.test.ts` | volá `fetch` so správnou URL, `POST`, hlavičkami `Content-Type` a `Accept: application/json` a telom s číslom | |
| 5 | `ping.test.ts` | 422 s `errors` od Laravelu | `ApiError` s prvou správou |
| 6 | `ping.test.ts` | 500 | `ApiError` so statusom |
| 7 | `ping.test.ts` | `fetch` hodí (sieť) | `ApiError` „Network error…“ |
| 8 | `PingForm.test.tsx` | odoslanie prázdneho formulára | chyby pri oboch poliach, `sendPing` nebol volaný |
| 9 | `PingForm.test.tsx` | platné údaje | `sendPing` volaný s `{ uuid, battery_percent: 85 }` (číslo) |
| 10 | `PingForm.test.tsx` | počas čakania (nevyriešený promise) | tlačidlo `disabled`, text „Sending…“ |
| 11 | `PingForm.test.tsx` | úspech | `role="status"` s „Data sent successfully“ |
| 12 | `PingForm.test.tsx` | `sendPing` zlyhá | `role="alert"` so správou chyby, tlačidlo opäť aktívne |

Testy hľadajú prvky podľa `getByLabelText` a `getByRole`, nie podľa CSS tried. Tak testujú to, čo vidí používateľ.

---

## Open Questions

Všetky rozhodnuté, zdôvodnenie je v Architecture Notes:

- Formát UUID na fronte nekontrolujeme, overí ho API a front zobrazí jeho 422 správu.
- `battery_percent` je celé číslo 0–100, rovnako ako v API.
- Adresa API je vo `VITE_API_URL`, nie vo Vite proxy.
- Po úspechu sa formulár nečistí.

---

## Security Considerations

| Otázka | Odpoveď |
|---|---|
| Nový vstup? | Áno, formulár. React escapuje výstup, chybové správy z API sa vkladajú ako text, nikdy cez `dangerouslySetInnerHTML`. Skutočná validácia je na serveri, frontová je len pre UX. |
| Kto čo vidí/robí? | Nemení sa nič, API je podľa zadania bez autentifikácie. |
| Citlivé dáta? | Nie. |
| Nové závislosti? | Len dev závislosti na testy. Žiadna runtime knižnica okrem Reactu. |
| Tajomstvá? | Nie. `VITE_*` premenné sú verejné (skončia v bundli), preto v nich nikdy nie je kľúč. Do gitu ide len `.env.example`. |

---

## Architecture Notes

- **Prečo `battery` drží string a na číslo sa mení až pri odoslaní:** `<input type="number">` vracia string a prázdne pole by sa inak zmenilo na `0`, čo je platná hodnota. Validácia by tak „prázdne“ neodhalila.
- **Prečo validácia ako čistá funkcia:** dá sa otestovať bez renderovania a komponent ostane krátky.
- **Prečo `status` ako jeden union namiesto viacerých booleanov:** nemôže nastať stav „loading a zároveň success“.
- **Prečo `fetch` a nie axios:** stačí na jeden POST a nepridáva závislosť. Rozdiel, ktorý treba poznať: `fetch` pri 4xx/5xx nehádže, `response.ok` treba skontrolovať ručne.
- **Nezrovnalosť zadaní:** React zadanie chce `POST /api/ping` s uuid v tele, Laravel zadanie má `POST /api/devices/{uuid}/ping`. Front volá presne to, čo chce jeho zadanie, a Laravel repo má na to alias. Opísané v README oboch projektov.
- **UUID formát kontroluje API, nie front:** zadanie chce len „povinné“. Laravel overí formát a vráti 422, front zobrazí prvú správu z `errors`. Tak je zároveň vidieť, že front správne číta chyby z API.
- **Celé číslo 0–100:** Laravel stĺpec aj validácia sú `integer`, front a back sa zhodujú.
- **`VITE_API_URL` namiesto Vite proxy:** jedna premenná, funguje aj po `npm run build`. Laravel má CORS pre `api/*` zapnutý defaultne.
- **Formulár sa po úspechu nečistí:** opakovaný ping toho istého zariadenia je tak pohodlnejší.

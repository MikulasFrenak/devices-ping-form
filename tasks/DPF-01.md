# DPF-01 — Formulár na odoslanie pingu zariadenia

**Ticket:** self-assigned (bez trackera), prefix `DPF`
**Type:** Feature
**Status:** open
**Branch:** `feature/DPF-01/ping-form`

---

## Goal

Malá React aplikácia s formulárom (`uuid`, `battery_percent`, tlačidlo Send), ktorá pošle `POST /api/ping` a zobrazí výsledok. Všetky bonusy: TypeScript, API volanie v samostatnom súbore, komponent pre správu o úspechu alebo chybe a testy formulára aj validácie. Funguje proti API z repa `devices-ping-api`.

---

## Acceptance Criteria

**Formulár**
- [ ] Pole `uuid` (text) a `battery_percent` (number), každé s `<label>`, plus tlačidlo **Send**.
- [ ] Len funkčné komponenty a `useState`.
- [ ] Odoslanie cez `fetch` (bez axiosu, jedna závislosť menej) na `POST {VITE_API_URL}/api/ping` s telom `{ "uuid": "string", "battery_percent": 85 }`. `battery_percent` ide ako **číslo**, nie string.

**Validácia na fronte (pred odoslaním, bez requestu pri chybe)**
- [ ] `uuid` je povinné (prázdne alebo len medzery = chyba).
- [ ] `battery_percent` je povinné celé číslo od 0 do 100 (prázdne, `-1`, `101`, `50.5` = chyba; `0` a `100` sú platné).
- [ ] Chyba sa ukáže pri poli (`aria-invalid`, `aria-describedby`). Formulár má `noValidate`, aby správy boli naše a testovateľné, nie bublina prehliadača.

**Stavy**
- [ ] Počas odosielania je tlačidlo `disabled` a text sa zmení na „Sending…“.
- [ ] Po úspechu sa zobrazí presne **„Data sent successfully“**.
- [ ] Pri chybe sa zobrazí chybová správa: pri 422 prvá správa z `errors` od Laravelu, pri inom statuse všeobecná správa so statusom, pri výpadku siete „Network error, is the API running?“.
- [ ] Nové odoslanie zmaže predchádzajúcu správu.

**Bonusy a ostatné**
- [ ] TypeScript v `strict` móde, `npm run build` (vrátane `tsc`) bez chýb.
- [ ] API volanie v `src/api/ping.ts`.
- [ ] Komponent `StatusMessage` pre úspech (`role="status"`) aj chybu (`role="alert"`).
- [ ] Testy nižšie prechádzajú cez `npm test`.
- [ ] `npm install && npm run dev` stačí na spustenie. `.env.example` obsahuje `VITE_API_URL=http://localhost:8000`.
- [ ] README podľa osnovy, vrátane poznámky o rozdiele endpointov.
- [ ] Voliteľné: GitHub Actions spúšťa `lint`, `test` a `build` na každý push a PR.

---

## Implementation Plan

Každý krok je jeden commit `DPF-01 - Summary`.

- [ ] **Scaffold.** `npm create vite@latest devices-ping-form -- --template react-ts`. Zmazať demo obsah (counter, logá). Node 20.19+ alebo 22.
- [ ] **Testy.** `npm i -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. V `vite.config.ts` `test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' }`, v setupe `import '@testing-library/jest-dom/vitest'`. Skripty `test` (`vitest run`) a `test:watch`.
- [ ] **Validácia ako čistá funkcia** `validatePing(values) → { uuid?: string; battery_percent?: string }` v `src/validation.ts` + unit testy. Najprv testy, potom kód.
- [ ] **API klient** `sendPing(payload): Promise<void>` v `src/api/ping.ts`. Vyhadzuje `ApiError` so zrozumiteľnou správou. URL z `import.meta.env.VITE_API_URL`. Typ v `src/vite-env.d.ts`. Testy s mockovaným `fetch`.
- [ ] **`StatusMessage`** komponent (`type: 'success' | 'error'`, `message`).
- [ ] **`PingForm`**: stav `uuid`, `battery` (string z inputu), `errors`, `status: 'idle' | 'loading' | 'success' | 'error'`, `message`. Testy s `vi.mock('../api/ping')`.
- [ ] **Vzhľad:** pár riadkov čistého CSS (bez UI knižnice), čitateľné na mobile.
- [ ] **Ručný test proti Laravel API** (Sail beží na :8000, zariadenie vytvorené cez curl): úspech, neznáme uuid, API vypnuté.
- [ ] **README.**
- [ ] Voliteľne CI (`/github-actions-setup`).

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

## Files to Touch

| File | Change |
|---|---|
| `.env.example` | `VITE_API_URL=http://localhost:8000` |
| `vite.config.ts` | sekcia `test` pre Vitest |
| `src/vite-env.d.ts` | typ `ImportMetaEnv.VITE_API_URL` |
| `src/api/ping.ts` + `ping.test.ts` | API klient a jeho testy |
| `src/validation.ts` + `validation.test.ts` | čistá validačná funkcia a testy |
| `src/components/StatusMessage.tsx` | správa o úspechu alebo chybe |
| `src/components/PingForm.tsx` + `PingForm.test.tsx` | formulár a jeho testy |
| `src/App.tsx`, `src/index.css` | rozloženie a štýly |
| `src/test/setup.ts` | jest-dom matchery |
| `README.md` | podľa osnovy |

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

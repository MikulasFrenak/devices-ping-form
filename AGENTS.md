# AGENTS.md — devices-ping-form

Formulár na odoslanie pingu zariadenia (React + TypeScript + Vite). Postup podľa verejného [ai-delivery-playbook](https://github.com/MikulasFrenak/ai-delivery-playbook).

## Stack
- React, TypeScript (strict), Vite, Node 20.19+ alebo 22
- Vitest + React Testing Library + user-event, jsdom
- oxlint z Vite šablóny, čisté CSS bez UI knižnice

## Príkazy
- `npm install && npm run dev`
- `npm test` — všetky testy, `npm run lint`, `npm run build` (vrátane typecheck)

## Konvencie
- Prefix ticketov `DPF`. Branche `feature/DPF-NN/short-kebab-desc`, commity `DPF-NN - Summary`.
- Task súbor `tasks/DPF-NN.md` vzniká pred implementáciou (`/create-task`).
- Len funkčné komponenty. API volania len v `src/api/`. Validácia ako čisté funkcie s unit testami.
- Testy hľadajú prvky podľa role a labelu (`getByRole`, `getByLabelText`), nie podľa CSS tried.
- Adresa API len z `VITE_API_URL` (bez neho default `http://localhost:8000` v `src/api/ping.ts`). `VITE_*` premenné sú verejné, nikdy v nich nie je kľúč.
- Do gitu ide len `.env.example`. Merguje človek, agent nikdy.

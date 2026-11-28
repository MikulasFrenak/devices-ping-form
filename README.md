# devices-ping-form

A small form that sends a device ping (UUID and battery level) to the devices API. Built with React, TypeScript and Vite.

![The ping form after a successful send](docs/screenshot.png)

## Getting started

Requires Node 20.19+ or 22.

```bash
git clone https://github.com/MikulasFrenak/devices-ping-form.git && cd devices-ping-form
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:8000
npm run dev            # http://localhost:5173
```

Without a `.env` file the app falls back to `http://localhost:8000`.

## Trying it with the API

1. Start [devices-ping-api](https://github.com/MikulasFrenak/devices-ping-api) (`./vendor/bin/sail up -d`, see its README). It listens on `http://localhost:8000`.
2. Create a device:
   ```bash
   curl -X POST http://localhost:8000/api/devices \
     -H 'Content-Type: application/json' -H 'Accept: application/json' \
     -d '{"uuid":"7f3c2a10-5b1e-4c8d-9a2f-1e6b0c4d8a71","name":"Sensor 1"}'
   ```
3. Put that UUID and a battery level into the form and press **Send**. You should see "Data sent successfully".

Things worth trying:
- an unknown UUID shows "Device not found." (the API answers 404);
- a value that is not a UUID is stopped by the form as soon as you leave the field, and no request is sent;
- with the API stopped, the form shows "Network error, is the API running?".

## Tests and other commands

```bash
npm test         # Vitest, runs once (npm run test:watch for watch mode)
npm run lint     # oxlint
npm run build    # type check (tsc) and production build
```

The tests cover the validation rules (including the UUID format), the API client (with `fetch` mocked: request shape, 422, 404, other errors, network failure) and the form's behaviour (field errors on leaving a field and on Send, loading state, success and error messages). They find elements by role and label, the way a user sees the page, not by CSS classes.

## Structure

```
src/
├── api/ping.ts                  sendPing(): the POST /api/ping call and ApiError
├── validation.ts                validatePing(): pure validation function
├── components/PingForm.tsx      the form: state, validation, submit, loading
├── components/StatusMessage.tsx success (role="status") or error (role="alert")
├── App.tsx                      page layout
└── index.css                    plain CSS, light and dark scheme
```

Each of `api/ping.ts`, `validation.ts` and `PingForm.tsx` has a `*.test.ts(x)` file next to it.

## Requirements covered

- ✅ Functional components and `useState` only
- ✅ `fetch` to `POST /api/ping` with `{ "uuid": "string", "battery_percent": 85 }`
- ✅ Validation before sending: UUID required and in UUID format, battery a whole number from 0 to 100, shown when a field is left and on Send
- ✅ Loading state: the button is disabled and reads "Sending…"
- ✅ "Data sent successfully" on success, a readable error message on failure
- ✅ Bonus: TypeScript (strict)
- ✅ Bonus: API call in its own file (`src/api/ping.ts`)
- ✅ Bonus: separate component for success and error messages
- ✅ Bonus: tests for the form and the validation
- ✅ Extra: GitHub Actions runs lint, tests and build on every push and pull request

## Decisions

- **Endpoint shape.** This assignment asks for `POST /api/ping` with the UUID in the body, while the Laravel assignment defines `POST /api/devices/{uuid}/ping`. The form calls exactly what its assignment asks for, and the API provides `/api/ping` as an alias that shares the same code. The API address comes from `VITE_API_URL`, not from a Vite proxy, so it also works after `npm run build`.
- **`battery_percent` is a whole number from 0 to 100**, the same rule as the API's validation, and it is sent as a number, not a string.
- **The UUID format is checked in the form and again by the API.** The form uses the same rule as Laravel's `uuid` validation (8-4-4-4-12 hex characters, any version), so it never rejects a UUID the API would accept. The API stays the source of truth: any 422 it returns is still shown.
- **Field errors appear when a field is left**, not while typing the first time. After that they update on every change, so fixing a value clears its error at once. Send shows the errors of all fields. Errors are derived from the current values on each render, not stored, so they cannot go stale.
- **The battery field is held as a string** until it is sent. An empty number input would otherwise become `0`, which is a valid value, and "empty" could not be detected.
- **One `status` value** (`'idle' | 'loading' | 'success' | 'error'`) instead of several booleans, so "loading and success at the same time" cannot happen.
- **`fetch` instead of axios.** One POST does not need a dependency. `fetch` does not throw on 4xx/5xx, so the client checks `response.ok` itself.
- **The form keeps its values after a successful send**, so pinging the same device again is one click.

## How I worked

Planned and built with an AI coding agent, following the workflow from my public [ai-delivery-playbook](https://github.com/MikulasFrenak/ai-delivery-playbook): a task file with acceptance criteria and a test plan before any code ([`tasks/DPF-01.md`](tasks/DPF-01.md)), tests first for the logic, small commits and a pull request that I reviewed and merged myself.

— Mikuláš Frenák, [mikulas-frenak.com](https://mikulas-frenak.com)

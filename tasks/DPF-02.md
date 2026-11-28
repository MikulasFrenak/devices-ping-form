# DPF-02 — Validácia formátu UUID a chyby pri opustení poľa

**Ticket:** self-assigned (bez trackera), prefix `DPF`
**Type:** Feature
**Status:** done — [PR #2](https://github.com/MikulasFrenak/devices-ping-form/pull/2), closed 2026-11-28
**Branch:** `feature/DPF-02/uuid-validation`
**Updates:** [DPF-01](DPF-01.md) (rozhodnutie „formát UUID kontroluje len API“)

---

## Goal

Pri ručnom teste proti API odišlo uuid `sad` na server. Pri vypnutom API to skončilo hláškou „Network error“, hoci chyba bola vo vstupe. Formulár má zlé uuid zachytiť sám, ešte pred requestom, a ukázať chybu hneď po opustení poľa, nie až po kliknutí na Send.

---

## Acceptance Criteria

- [x] `uuid` musí mať formát UUID (`8-4-4-4-12` hex znakov, veľké aj malé písmená, okolité medzery sa ignorujú), rovnako ako pravidlo `uuid` v Laraveli. Inak chyba „UUID must be in the format xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.“ a žiadny request.
- [x] Prázdne uuid ostáva „UUID is required.“
- [x] Chyba poľa sa ukáže po jeho opustení (blur). Kým sa používateľ poľa nedotkol, chyba sa neukazuje.
- [x] Po prvom opustení sa chyba prepočíta pri každej zmene, takže po oprave hneď zmizne.
- [x] Send ukáže chyby všetkých polí, aj nedotknutých, a request nepošle.
- [x] 422 z API sa ďalej zobrazuje ako doteraz. Server ostáva zdrojom pravdy.
- [x] Testy prechádzajú, README a DPF-01 popisujú nové správanie.

---

## What was built

`validatePing` checks the UUID format (Laravel `uuid` rule). `PingForm` keeps a `touched` flag per field and derives errors from the values on each render; blur marks a field, Send marks all. 38 tests.

Still to do by hand: re-run the manual test against the real Laravel API.

---

## Architecture Notes

- **Prečo validovať formát aj na fronte:** zadanie chce validáciu pred odoslaním. Bez nej zlé uuid čaká na odpoveď servera, a keď server nebeží, používateľ vidí sieťovú chybu namiesto chyby vo vstupe. Server ostáva zdrojom pravdy, front len zrýchľuje spätnú väzbu.
- **Regex zodpovedá Laravel pravidlu `uuid`:** hex `8-4-4-4-12` bez kontroly verzie. Prísnejší front by odmietol uuid, ktoré API prijme.
- **Chyby odvodené zo stavu, nie uložené:** `validatePing(values)` + `touched` dá chyby pri každom renderi, takže nemôžu zostať zastarané po zmene hodnoty.
- **Blur, nie každý stlačený kláves od začiatku:** chyba počas prvého písania by rušila. Po prvom opustení poľa sa už validuje priebežne, aby oprava hneď zmizla.

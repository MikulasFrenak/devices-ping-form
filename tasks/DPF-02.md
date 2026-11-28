# DPF-02 — Validácia formátu UUID a chyby pri opustení poľa

**Ticket:** self-assigned (bez trackera), prefix `DPF`
**Type:** Feature
**Status:** open
**Branch:** `feature/DPF-02/uuid-validation`
**Updates:** [DPF-01](DPF-01.md) (rozhodnutie „formát UUID kontroluje len API“)

---

## Goal

Pri ručnom teste proti API odišlo uuid `sad` na server. Pri vypnutom API to skončilo hláškou „Network error“, hoci chyba bola vo vstupe. Formulár má zlé uuid zachytiť sám, ešte pred requestom, a ukázať chybu hneď po opustení poľa, nie až po kliknutí na Send.

---

## Acceptance Criteria

- [ ] `uuid` musí mať formát UUID (`8-4-4-4-12` hex znakov, veľké aj malé písmená, okolité medzery sa ignorujú), rovnako ako pravidlo `uuid` v Laraveli. Inak chyba „UUID must be in the format xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.“ a žiadny request.
- [ ] Prázdne uuid ostáva „UUID is required.“
- [ ] Chyba poľa sa ukáže po jeho opustení (blur). Kým sa používateľ poľa nedotkol, chyba sa neukazuje.
- [ ] Po prvom opustení sa chyba prepočíta pri každej zmene, takže po oprave hneď zmizne.
- [ ] Send ukáže chyby všetkých polí, aj nedotknutých, a request nepošle.
- [ ] 422 z API sa ďalej zobrazuje ako doteraz. Server ostáva zdrojom pravdy.
- [ ] Testy prechádzajú, README a DPF-01 popisujú nové správanie.

---

## Plan

- [ ] Testy pre formát UUID v `validation.test.ts`, potom regex vo `validatePing`.
- [ ] `PingForm`: stav `touched` pre každé pole, chyby odvodené z `validatePing` a `touched` (žiadny samostatný stav `errors`), `onBlur` označí pole ako dotknuté, submit označí všetky.
- [ ] Testy formulára: blur ukáže chybu, oprava ju zmaže, neplatné uuid neodošle request, nedotknuté pole chybu neukazuje.
- [ ] README (Decisions), DPF-01 (`**Updated by:** DPF-02`).

---

## Architecture Notes

- **Prečo validovať formát aj na fronte:** zadanie chce validáciu pred odoslaním. Bez nej zlé uuid čaká na odpoveď servera, a keď server nebeží, používateľ vidí sieťovú chybu namiesto chyby vo vstupe. Server ostáva zdrojom pravdy, front len zrýchľuje spätnú väzbu.
- **Regex zodpovedá Laravel pravidlu `uuid`:** hex `8-4-4-4-12` bez kontroly verzie. Prísnejší front by odmietol uuid, ktoré API prijme.
- **Chyby odvodené zo stavu, nie uložené:** `validatePing(values)` + `touched` dá chyby pri každom renderi, takže nemôžu zostať zastarané po zmene hodnoty.
- **Blur, nie každý stlačený kláves od začiatku:** chyba počas prvého písania by rušila. Po prvom opustení poľa sa už validuje priebežne, aby oprava hneď zmizla.

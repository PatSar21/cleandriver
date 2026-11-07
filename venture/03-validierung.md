# 03 – Validierung: erst Beweis, dann Bau

Methodische Grundlage für Interviews: *The Mom Test* (Rob Fitzpatrick) – frage nach
vergangenem Verhalten, nicht nach Meinungen über die Zukunft.

## Stufe 1 – Problem-Interviews (Woche 1–3)

**Ziel:** 15–20 Gespräche mit der Zielgruppe. Kein Pitch, keine Lösung zeigen.

Leitfaden (für Idee A, mit `/kundeninterview` für andere Ideen anpassen):

1. „Erzähl mir von der letzten Messe, auf der du warst. Was ist mit den Kontakten danach passiert?“
2. „Wie kommen die Kontaktdaten heute ins CRM? Wer macht das, wie lange dauert es?“
3. „Was ist das Teuerste, das dabei schiefgeht?“ (verlorene Leads, Nacharbeit, Datenschutz)
4. „Was habt ihr schon ausprobiert, um das zu lösen? Was hat es gekostet?“
5. „Wer entscheidet über so ein Budget? Wann wird es geplant?“
6. „Mit wem sollte ich noch sprechen?“ (→ Empfehlungskette)

**Verboten:** „Würdest du …?“, „Fändest du gut, wenn …?“ – Antworten darauf sind wertlos.

**Signal-Skala pro Gespräch** (in `logs/interviews.md` eintragen):
- 0 = kein Problem / „nice to have“
- 1 = Problem bestätigt, aber kein Aufwand bisher betrieben
- 2 = hat schon Geld oder Zeit investiert, um es zu lösen
- 3 = will sofort testen / bietet Folgetermin mit Entscheider an

## Stufe 2 – Fake-Door / Landingpage (Woche 3–5)

- Eine Seite, ein Versprechen, ein Preis, ein Button („Pilot anfragen“ / „Vorbestellen“).
- Traffic: eigene LinkedIn-Reichweite, 30–50 direkte Nachrichten an Interviewpartner und
  deren Empfehlungen. Bezahlte Werbung erst, wenn die Botschaft aus Stufe 1 klar ist.
- Hosting: Netlify (ist bei dir verbunden). Leads in Supabase (verbunden) oder einfach per Formular.

## Stufe 3 – Geld oder Verbindlichkeit (Woche 5–8)

Top-Gründer validieren mit Geld, nicht mit Klicks:
- **B2B:** bezahlter Pilot (z. B. eine Messe, ein Team, fester Preis) oder unterschriebene
  Absichtserklärung mit Budget und Datum.
- **B2C/haptisch:** Vorbestellung mit Anzahlung oder Crowdfunding-Kampagne vor der Serienfertigung.

## Abbruch- und Weiter-Kriterien

Diese Schwellen sind **meine Faustregeln**, kein Branchenstandard. Lege deine eigenen fest,
**bevor** du die Ergebnisse siehst – sonst redest du sie dir schön.

| Gate | Weiter, wenn … | Umsteuern/Stopp, wenn … |
|---|---|---|
| Nach 15 Interviews | ≥ 5 Gespräche mit Signal 2–3 | < 3 Gespräche mit Signal ≥ 2 |
| Nach Fake-Door | ≥ 10 qualifizierte Anfragen | < 3 Anfragen trotz 50+ direkter Ansprachen |
| Nach 8 Wochen | ≥ 1 bezahlter Pilot oder ≥ 3 Vorbestellungen mit Anzahlung | 0 Zahlungen |

## Logs

- `logs/interviews.md` – jedes Gespräch: Datum, Rolle, Firma (anonymisiert, wenn gewünscht), Signal, Zitate
- `logs/entscheidungen.md` – jede größere Entscheidung mit Begründung und Datum

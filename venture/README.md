# Founder OS – Patrick Sarpen

Ein Betriebssystem für die Gründung eines digitalen (optional: digital + haptischen)
Unternehmens. Gebaut auf deinem tatsächlichen Profil (siehe `card/src/content.js`),
nicht auf generischen Gründer-Tipps.

> **Ehrlicher Rahmen:** Nichts hier ersetzt Steuerberatung, Rechtsberatung oder echte
> Kundengespräche. Alle Rechts-, Steuer- und Zahlenangaben sind mit **⚠ prüfen**
> markiert, wenn ich mir nicht sicher bin oder sie sich seit meinem Wissensstand
> geändert haben können. Bewertungen von Ideen sind meine Einschätzung, keine Daten.

## Was hier liegt

| Datei | Wozu |
|---|---|
| [`01-founder-profil.md`](01-founder-profil.md) | Deine unfairen Vorteile, Lücken und harten Randbedingungen |
| [`02-ideen-scan.md`](02-ideen-scan.md) | 4 Ideen inkl. haptisch-nachhaltiger Optionen, bewertet, mit Empfehlung |
| [`03-validierung.md`](03-validierung.md) | Wie Top-Gründer validieren: Interviews, Fake-Door, Vorverkauf, Abbruchkriterien |
| [`04-ai-stack.md`](04-ai-stack.md) | AI-first Betrieb: welche Funktion welches Werkzeug/Agent übernimmt |
| [`05-haptisches-produkt.md`](05-haptisches-produkt.md) | Weg vom Prototyp zur Serie, Nachhaltigkeit, Pflichten in DE/EU |
| [`06-gruendung-de.md`](06-gruendung-de.md) | Rechtsform, Anmeldungen, Steuern, Förderung |
| [`07-kennzahlen.md`](07-kennzahlen.md) | Unit Economics, Nordstern-Kennzahl, Wochen-Dashboard |
| [`08-90-tage-plan.md`](08-90-tage-plan.md) | 13 Wochen mit Entscheidungs-Gates |
| [`09-pitch-und-kapital.md`](09-pitch-und-kapital.md) | Bootstrapping vs. Kapital, One-Pager, Pitch-Struktur |
| [`10-gruendungszuschuss.md`](10-gruendungszuschuss.md) | Gründung aus ALG I: Ablauf, Reihenfolge, Unterlagen, Businessplan-Gliederung |
| [`11-angebot-vertriebsstudio.md`](11-angebot-vertriebsstudio.md) | Leistungen, Pakete, Preise, Rechtsfallen, Krankenversicherung |
| [`12-eigene-akquise.md`](12-eigene-akquise.md) | Wie du die ersten 5 Kunden gewinnst: Kanäle, LinkedIn-Sequenzen, Kennzahlen |
| [`finanzplan-vertriebsstudio.xlsx`](finanzplan-vertriebsstudio.xlsx) | Break-even und 12-Monats-Liquidität mit Formeln – gelbe Felder ausfüllen |
| [`logs/`](logs/) | Interview-Log, Entscheidungs-Log, Wochen-Reviews (wächst mit) |

## Claude-Skills (im Repo unter `.claude/skills/`)

Diese Skills machen die wiederkehrenden Gründer-Abläufe mit Claude Code reproduzierbar.
Aufruf in Claude Code mit `/<name>` oder einfach in Worten:

| Skill | Was er tut |
|---|---|
| `/idee-bewerten` | Bewertet eine neue Idee gegen deine Scorecard und trägt sie in `02-ideen-scan.md` ein |
| `/kundeninterview` | Erstellt einen Gesprächsleitfaden **oder** wertet Notizen/Transkript aus → `logs/interviews.md` |
| `/unit-economics` | Rechnet Deckungsbeitrag, CAC-Grenze, Break-even für ein Produkt durch |
| `/wochen-review` | Wöchentlicher Review: Zahlen, Lernen, Entscheidungen, Top-3 der nächsten Woche |
| `/launch-check-de` | Pflicht-Checkliste vor dem ersten Verkauf in Deutschland (Recht, Verpackung, Steuern) |

## Arbeitsrhythmus (was gute Gründer wöchentlich wirklich tun)

1. **Montag, 30 Min:** Top-3 der Woche festlegen – maximal eine davon „bauen“, mindestens eine „mit Kunden sprechen“.
2. **Täglich:** Mindestens ein Kundenkontakt in der Validierungsphase (Gespräch, Nachricht, Demo).
3. **Freitag, 45 Min:** `/wochen-review` – Kennzahl, Gelerntes, eine Entscheidung ins Entscheidungs-Log.
4. **Alle 4 Wochen:** Gate-Entscheidung aus `08-90-tage-plan.md`: weiter / umsteuern / stoppen.

## Die eine Regel

Nichts bauen, was nicht vorher jemand bezahlen oder verbindlich vorbestellen wollte.
Du kannst verkaufen – das ist dein größter Hebel. Verkauf zuerst, Produkt danach.

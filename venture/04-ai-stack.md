# 04 – AI-first Betrieb

Prinzip: **Du machst nur, was Vertrauen, Urteil oder Unterschrift braucht.**
Alles andere wird von AI vorbereitet und von dir freigegeben.

Die Werkzeuge unten sind die, die in deiner Claude-Umgebung **bereits als Verbindungen
auftauchen** (Stand dieser Sitzung). Ich habe nicht geprüft, welche Tarife du jeweils hast
und was sie kosten – ⚠ Preise und Funktionsumfang bitte selbst in den aktuellen Tarifen prüfen.

| Funktion | Was AI übernimmt | Werkzeug | Was bei dir bleibt |
|---|---|---|---|
| Recherche & Wettbewerb | Marktüberblick, Wettbewerbsvergleich, Quellen sammeln | Claude (Web-Recherche) | Plausibilität prüfen, Quellen gegenlesen |
| Kundeninterviews | Leitfaden, Mitschrift, Auswertung, Muster über viele Gespräche | Granola / Wispr Flow + Skill `/kundeninterview` | Gespräch selbst führen |
| Outbound | Recherche je Ansprechpartner, Entwurf personalisierter Nachrichten | Claude + Gmail (Entwürfe) | Jede Nachricht vor Versand lesen |
| Termine | Zeitvorschläge, Einladungen | Google Calendar | – |
| Landingpage / Web | Seite bauen, deployen | Claude Code + Netlify | Botschaft und Preis entscheiden |
| Backend / Daten | Leads, Nutzer, App-Daten | Supabase | Datenschutz-Entscheidungen |
| Shop (haptisch) | Produktseiten, Varianten, Rabatte, Auswertung | Shopify | Preise, Lieferanten, Retouren-Policy |
| Visuals & Ads | Produktbilder, Kurzvideos, Ad-Varianten | Higgsfield | Markenwirkung, Kennzeichnung als AI-generiert wo nötig |
| Aufgaben / Plan | Wochenplan, Gates | Asana | Prioritäten |
| Dokumente | Verträge-Entwürfe, Angebote, One-Pager | Google Drive / Dropbox | Rechtliche Freigabe durch Profis |
| Freelancer | Designer, Entwickler-Review, Industrie-Design | Upwork | Auswahl, Briefing |
| Wiederkehrende Abläufe | Bewertung, Review, Checklisten | Claude-Skills in `.claude/skills/` | Entscheidungen ins Log |

## Regeln für AI im Unternehmen

1. **Keine ungeprüften Fakten nach außen.** Zahlen, Rechtsaussagen und Zitate in Marketing
   und Angeboten vor Veröffentlichung gegen Primärquellen prüfen.
2. **Kundendaten:** nur in Werkzeuge, für die ein Auftragsverarbeitungsvertrag (AVV) vorliegt.
   ⚠ Für jedes Werkzeug prüfen, ob und wo es einen AVV anbietet.
3. **Kennzeichnung:** Die Transparenzpflichten des EU AI Act für bestimmte AI-generierte Inhalte
   (Art. 50) sollten nach meinem Stand ab August 2026 gelten. ⚠ Es gab Vorschläge, Fristen zu
   verschieben – aktuellen Stand prüfen.
4. **Alles Wiederholte wird ein Skill.** Wenn du etwas zum dritten Mal mit Claude machst,
   sag „mach daraus einen Skill“.

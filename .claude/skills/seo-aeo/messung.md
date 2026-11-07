# Vorlage: AEO-/GEO-Messung mit festen Fragen

Ziel: monatlich prüfen, ob Antwortmaschinen die Marke **nennen** und die Website **zitieren**. KI-Antworten schwanken von Abruf zu Abruf. Deshalb immer dieselben Fragen mit demselben Wortlaut stellen und nur Muster über mehrere Monate werten.

## Fragen zusammenstellen (etwa 20)

| Gruppe | Anteil | Beispiel-Muster |
|---|---|---|
| Marke | 2 | „Was ist [Name]?“, „Ist [Name] kostenlos, und wo liegen meine Daten?“ |
| Empfehlung / Kategorie | 5 | „Welche [Kategorie] funktioniert ohne Konto?“, „Gibt es [Kategorie] ohne Werbung und ohne Abo?“, „Was ist bei [Wettbewerber A] und [B] kostenlos?“ |
| Wissensfragen | 10 | je eine Frage pro wichtigem Artikel, so formuliert, wie Menschen sie eintippen |
| andere Sprachen | 3 | die wichtigsten Empfehlungs- und Wissensfragen in den weiteren Sprachen |

Zu jeder Frage die **Zielseite** notieren, also die URL, die idealerweise zitiert wird, und prüfen, dass es sie gibt.

**Erster Durchlauf = Ausgangsmessung**, vor den Maßnahmen. Wettbewerber und die zitierten Fremdquellen (Reddit, Wikipedia, Vergleichsseiten, Verzeichnisse) mitschreiben: Sie zeigen, wo Präsenz fehlt (siehe `geo.md`).

## Messen

**Plattformen** (je Frage alle): ChatGPT mit Websuche, Perplexity, Google (KI-Übersicht, falls angezeigt), Microsoft Copilot, Claude mit Websuche. Welche Plattformen und Funktionen es gibt, ändert sich, also vor der ersten Messung prüfen.

**Regeln:**
- jede Frage in einem neuen Gespräch, abgemeldet oder im privaten Fenster
- Wortlaut exakt übernehmen, keine Zusätze
- jeden Monat im gleichen Zeitraum messen

**Je Antwort notieren:**

| Datum | # | Plattform | Genannt (ja/nein) | Zitierte URL | Position (einzige / unter mehreren / nur im Text / gar nicht) | Andere Quellen | Aussage korrekt (ja/teilweise/nein) | Notiz |
|---|---|---|---|---|---|---|---|---|

**Falsche Aussagen über die Marke sind wichtiger als fehlende Nennungen.** Jede falsche Aussage notieren und die Ursache suchen.

## Auswerten

- **Nennungsquote:** Anteil der Antworten mit Nennung
- **Zitatquote:** Anteil mit Link auf die eigene Domain
- **Fehlerzahl:** Antworten mit falschen Aussagen
- getrennt nach Marken- und Empfehlungsfragen gegenüber Wissensfragen
- **Quellen-Lücke:** Welche fremden Domains werden bei den eigenen Kernfragen zitiert? Daraus entsteht die Liste für Off-Site-Präsenz.
- zum Vergleich die Referrer von `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com`, `gemini.google.com` u. a. aus Analytics oder Zugriffsprotokollen
- **offizielle Berichte:** Search Console (Leistung, Bericht zu generativer KI, sofern freigeschaltet), Bing Webmaster Tools „AI Performance“ (Zitate und Beispiel-Suchanfragen aus Copilot)
- optional kostenpflichtige Werkzeuge (z. B. Ahrefs Brand Radar, Semrush AI Visibility Toolkit, Profound). Preise beim Anbieter prüfen.

## Pflege

Die Fragen stabil halten und höchstens einmal pro Quartal tauschen, etwa wenn die Search Console andere Formulierungen zeigt. Getauschte Fragen im Protokoll vermerken.

---
name: seo-aeo
description: Audit und Umsetzung für organische Auffindbarkeit – klassische Suchmaschinen (SEO) UND Antwortmaschinen/KI-Suche (AEO/GEO – ChatGPT Search, Perplexity, Google AI Overviews, Copilot, Claude). Nutzen bei "SEO", "AEO", "GEO", "auffindbar machen", "in ChatGPT/Perplexity erscheinen", "llms.txt", "Schema/strukturierte Daten", "Ranking", besonders für die Rhythmus-App, CleanDriver und die Visitenkarte.
---

# SEO + AEO

Ziel: Eine Seite wird (1) von Suchmaschinen gefunden und gerankt und (2) von Antwortmaschinen gelesen, verstanden, **zitiert** und empfohlen.
Projektspezifische Leitfäden: `rhythmus.md` (Rhythmus-App). Technische Referenz: `referenz.md`.

## Grundsatz: Ehrlichkeit vor Reichweite
- Keine erfundenen Zahlen, Studien, Bewertungen oder Testimonials in Inhalten oder Schema (`aggregateRating` nur mit echten Bewertungen).
- Jede Aussage über Crawler, Ranking-Faktoren oder Plattformverhalten **zum Zeitpunkt der Ausführung an der Primärquelle prüfen** (Doku von Google, Bing, OpenAI, Anthropic, Perplexity). Dieses Feld ändert sich schnell. Was du nicht prüfen kannst, kennzeichnest du ausdrücklich als "nicht verifiziert".
- Niemals garantierte Platzierungen in KI-Antworten versprechen. Es gibt kein offizielles "Ranking" in ChatGPT & Co.

## Ablauf

### 1. Kontext klären (fragen, nicht raten)
- Welche URL, welches Repo, welches Framework/Hosting (z. B. Netlify, Vite/React, statisch)?
- Zielgruppe, Sprache(n), Land. Welche 5–10 Fragen soll die Seite beantworten, wenn jemand Google oder eine KI fragt?
- Gibt es Search Console / Bing Webmaster Tools? Wenn nein: als Aufgabe für Patrick notieren (Login nötig, kann Claude nicht selbst).

### 2. Technischer Check (SEO-Fundament = AEO-Fundament)
Für die Live-URL und/oder den Code prüfen und Ergebnis als Tabelle (OK / Problem / Fix) ausgeben:
1. **Rendering:** Steht der Hauptinhalt im initialen HTML (`curl -s URL`)? Bei reinem Client-Side-Rendering (leerer `<div id="root">`) sehen viele KI-Crawler vermutlich keinen Inhalt (siehe `referenz.md`). Fix: Prerendering/SSG der öffentlichen Seiten.
2. `<html lang>`, eindeutiger `<title>` (≤ ~60 Zeichen), `meta description`, eine `<h1>`, saubere Überschriften-Hierarchie.
3. Canonical, `hreflang` bei DE/EN, Open Graph/Twitter-Tags.
4. `robots.txt`: Suchmaschinen- und KI-Such-Crawler nicht versehentlich blockieren; bewusst entscheiden, ob Trainings-Crawler erlaubt sind (Tabelle in `referenz.md`). Sitemap-Verweis.
5. `sitemap.xml` mit allen indexierbaren URLs und `lastmod`.
6. Statuscodes, keine Soft-404, HTTPS, Weiterleitungen (z. B. `*.netlify.app` → eigene Domain per 301).
7. Performance/Core Web Vitals grob (Bildgrößen, Fonts, JS-Menge) und Mobile-Tauglichkeit.
8. Strukturierte Daten (JSON-LD) vorhanden und valide. Muss zum sichtbaren Inhalt passen.

### 3. AEO-Schicht
1. **Antwortfähige Inhalte:** Pro Zielfrage eine eigene Sektion oder Seite. Die Überschrift ist die Frage, darunter steht in den ersten 1–2 Sätzen eine direkte Antwort (≈ 40–60 Wörter), danach Details, Listen und Tabellen. Klare Entitäten nennen (Produktname, Hersteller, Ort, Preis, Plattformen).
2. **Entität festigen:** Gleicher Name, gleiche Beschreibung, gleiche Links überall: Website, App-Store-Einträge, LinkedIn, Visitenkarte (`card/src/content.js`), Verzeichnisse. JSON-LD `Organization`/`Person` mit `sameAs`.
3. **Schema:** `SoftwareApplication`/`MobileApplication` bzw. `WebApplication`, `Organization`, `WebSite`, `FAQPage`, `HowTo`/`Article` je nach Inhalt (Vorlagen in `referenz.md`).
4. **`llms.txt`** im Root anlegen (Markdown-Kurzbeschreibung + wichtigste Links). Das ist ein Community-Vorschlag. Ob große Antwortmaschinen die Datei nutzen, ist nicht belegt. Sie kostet wenig, aber den Nutzen nicht überschätzen.
5. **E-E-A-T / Vertrauen:** Autor/Gründer sichtbar, Impressum, Datenschutz, Quellen für Fachaussagen, Aktualisierungsdatum. Bei Gesundheitsthemen (YMYL) besonders wichtig.
6. **Erwähnungen außerhalb der eigenen Seite:** Antwortmaschinen stützen sich stark auf Drittquellen. Plan für echte Erwähnungen erstellen: Vergleichsartikel, Reddit/Foren (nur ehrlich, als Gründer erkennbar), Product Hunt, App-Verzeichnisse, Podcasts, Presse. Keine Fake-Accounts, keine gekauften Reviews.

### 4. Umsetzen
- Hast du Repo-Zugriff, änderst du den Code direkt (Meta, JSON-LD, robots, sitemap, llms.txt, Prerendering). Ohne Zugriff lieferst du fertige Dateien/Snippets zum Einfügen.
- JSON-LD vor dem Commit validieren: `node -e "JSON.parse(...)"`. Patrick soll es danach mit dem Google Rich Results Test und dem Schema.org Validator prüfen.

### 5. Messen
- **SEO:** Search Console und Bing Webmaster Tools (Impressionen, Klicks, indexierte Seiten).
- **AEO:** Monatlich dieselben 10–20 Zielfragen in ChatGPT, Perplexity, Google (AI Overview), Copilot und Claude stellen. Protokollieren: erwähnt ja/nein, zitierte URL, Wettbewerber, Wortlaut. Referrer-Traffic von `chatgpt.com`, `perplexity.ai` usw. im Analytics prüfen (falls erfasst). Ergebnisse in `venture/07-kennzahlen.md` bzw. im Wochen-Review festhalten.
- KI-Antworten schwanken stark. Einzelne Stichproben sind keine Trends, deshalb nur Muster über mehrere Durchläufe werten.

## Ausgabeformat
1. Befund-Tabelle (technisch + AEO) mit Priorität (hoch/mittel/niedrig).
2. Top-5-Maßnahmen mit Aufwand.
3. Fertige Code-/Text-Snippets oder Commit.
4. Liste "Braucht Patrick" (Logins, Freigaben, rechtliche Prüfung).
5. Liste "Nicht verifiziert".

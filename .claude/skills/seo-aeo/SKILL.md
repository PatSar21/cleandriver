---
name: seo-aeo
description: Macht eine beliebige Website organisch auffindbar – in Suchmaschinen (SEO), als direkte Antwort (AEO) und als zitierte Quelle in generativer KI-Suche (GEO – ChatGPT, Perplexity, Gemini, Google KI-Übersicht/AI Mode, Copilot, Claude). Audit, Umsetzung im Code, Präsenz außerhalb der Website, Deploy-Prüfung und monatliche Messung. Nutzen bei "SEO", "AEO", "GEO", "KI-Sichtbarkeit", "in ChatGPT/Perplexity erscheinen", "AI citations", "llms.txt", "Schema", "FAQ", "Entität", "Reddit/Wikipedia für KI", "Sichtbarkeit messen". Besonders für die Rhythmus-App (rhythmus.app), CleanDriver und die digitale Visitenkarte.
---

# SEO + AEO + GEO

Ziel: Eine Website wird (1) von Suchmaschinen gefunden und gerankt (SEO), (2) als genaue Antwort auf konkrete Fragen übernommen (AEO, „Präzision“) und (3) von generativen Systemen als vertrauenswürdige Quelle genannt und zitiert, auch bei offenen Empfehlungsfragen (GEO, „Präsenz“).

**Was Google offiziell sagt (Leitfaden vom Mai 2026, Details in `geo.md`):** AEO und GEO sind für Google „immer noch SEO“. Der stärkste Hebel sind eigenständige, hilfreiche Inhalte. Spezielles KI-Markup, `llms.txt` und Zerhacken in Häppchen sind für Googles KI-Funktionen nicht nötig. Andere Anbieter sagen dazu wenig Offizielles. Dort hilft, was nachweislich zitiert wird: belegte, eigene Inhalte und Präsenz auf den Quellen, die die jeweilige Plattform nutzt.

Begleitdateien:
- `rhythmus.md`: Stand, Maßnahmen und GEO-Plan für die Rhythmus-App (Code im privaten Repo `PatSar21/rhythmus`, dort `seo/README.md`, `seo/aeo-messung.md`, `RELEASE.md`)
- `referenz.md`: KI-Crawler, Rendering-Test, Vorlagen für `llms.txt` und JSON-LD
- `muster.md`: erprobte Bausteine (statische FAQ, „Kurz gesagt“, Quellen im JSON-LD, Tests)
- `messung.md`: Vorlage für die monatliche Messung mit festen Fragen
- `geo.md`: GEO im Detail: offizielle Aussagen, Studienlage mit Belastbarkeit, die sechs Schritte geprüft, Off-Site-Präsenz, Entitäts-Inventar, Werkzeuge, Quellen

## Grundsätze

- **Ehrlichkeit vor Reichweite.** Keine erfundenen Zahlen, Studien, Bewertungen oder Testimonials, weder im Text noch im Schema. `aggregateRating` nur mit echten, sichtbaren Bewertungen. `reviewedBy` nur, wenn eine Fachperson wirklich geprüft hat und genannt werden möchte.
- **Nichts aus dem Gedächtnis behaupten, was sich ändert.** Crawler-Namen, Google-Features und Plattformverhalten bei jeder Ausführung an der Primärquelle prüfen (Doku von Google, Bing, OpenAI, Anthropic, Perplexity). Was nicht prüfbar ist, als „nicht verifiziert“ kennzeichnen.
- **Keine Garantien.** Es gibt kein offizielles Ranking in KI-Antworten. Indexierung dauert Tage bis Wochen und ist nicht garantiert.
- **Eine Quelle der Wahrheit.** Texte nicht kopieren. Statische Seiten, `llms.txt` und Schema werden aus denselben Daten gebaut wie die Website selbst, und ein Test fängt Abweichungen ab.
- **Bestehendes zuerst lesen.** Viele Seiten haben schon SEO-Arbeit, Redaktionsregeln oder eine Wissensbasis. Erst lesen, dann ergänzen, nichts doppelt bauen, keine Produktlinie unterlaufen.

## Ablauf

### 0. Ausgangslage messen (vor jeder Maßnahme)
Erster Durchlauf von `messung.md`: Wird die Marke bei den Kernfragen genannt, welche Wettbewerber und welche Quellen tauchen auf? Wer heute zitiert wird, zeigt die Lücke. Dazu die vorhandenen Berichte ansehen: Search Console (Leistung, Bericht zu generativer KI, falls vorhanden) und Bing Webmaster Tools („AI Performance“).

### 1. Kontext klären (fragen, nicht raten)
- Domain, Repo, Framework und Hosting. Wie wird deployt (Git-Anbindung, CLI, Upload)?
- Zielgruppe, Sprachen, Länder. Welche 10–20 Fragen soll die Seite beantworten, wenn jemand Google oder eine KI fragt?
- Gibt es Search Console und Bing Webmaster Tools? Gibt es Analytics oder Zugriffsprotokolle?
- **Sensibles Thema?** Gesundheit, Finanzen, Recht (YMYL): Dann gelten zusätzlich die Leitplanken unten.

Ist die Live-Seite aus der Sitzung nicht erreichbar, das offen sagen und mit Code oder Hosting-Daten arbeiten. Ohne Prüfung keine Aussagen über den Live-Stand.

### 2. Technischer Check
Für Code und Live-URL prüfen und als Tabelle ausgeben (OK / Problem / Fix):
1. **Rendering:** Steht der Hauptinhalt im initialen HTML? Bei reinem Client-Side-Rendering sehen Crawler ohne JavaScript nichts (Test in `referenz.md`). Fix: SSG, Prerendering oder statische Seiten für öffentliche Inhalte, mindestens ein Ersatztext im `#root`.
2. `<html lang>`, eindeutiger `<title>`, `meta description`, eine `<h1>`, saubere Überschriften.
3. Canonical, `hreflang` bei mehreren Sprachen, Open Graph.
4. `robots.txt` (Crawler-Tabelle in `referenz.md`) und Sitemap-Verweis.
5. `sitemap.xml` vollständig, mit `lastmod`. Neue Seiten eintragen.
6. Statuscodes: keine Soft-404 (SPA-Regel `/* → index.html` liefert 200 für alles), Weiterleitungen von alten Domains per 301.
7. Service Worker/PWA: Statische Seiten dürfen nicht von der App-Hülle überdeckt werden (Ausnahmen in `navigateFallbackDenylist` und `globIgnores`).
8. Strukturierte Daten (JSON-LD) vorhanden, gültig und passend zum sichtbaren Inhalt.

### 3. AEO-Schicht: Antworten übernehmbar machen (Bausteine in `muster.md`)
1. **„Kurz gesagt“** unter jeder Überschrift: direkte Antwort in 40–70 Wörtern. Gut für Menschen und Antwortmaschinen. Für Google laut Leitfaden kein eigener Hebel, also keine Texte nur für KI umschreiben oder zerhacken.
2. **Statische FAQ-Seite** mit `FAQPage`, gebaut aus der Quelle, die auch die App nutzt.
3. **JSON-LD:** `WebSite`, `Organization` (mit `sameAs` auf Store- und Profil-Links), `SoftwareApplication`/`WebApplication` für Apps, `Article` mit `citation` (Quellenliste), `abstract` (= Kurz gesagt) und `dateModified`.
4. **`llms.txt`** aus denselben Daten, optional. Google nutzt sie laut eigener Aussage nicht (schadet und nützt dort nicht). Für andere Dienste und Agenten ist sie ein Community-Vorschlag mit unbelegtem Nutzen. Nur anlegen, wenn sie automatisch aktuell bleibt.

### 3b. GEO-Schicht: Quelle werden, auf und außerhalb der Website (Details in `geo.md`)
1. **Eigenständigkeit vor Form:** Was hat diese Website, das sonst niemand hat? Eigene Daten (anonym, mit Methode), eigene Prüfungen, Primärquellen. Keine Nacherzählung dessen, was überall steht. Das ist der am besten belegte Hebel (Google-Leitfaden, GEO-Paper).
2. **Belegen:** Fachaussagen mit Quellen, Zahlen mit Herkunft, wörtliche Zitate nur echt und mit Quelle. Das GEO-Paper fand dadurch in Experimenten deutlich mehr Sichtbarkeit.
3. **Echte Fragen statt Deko-FAQ:** Fragen aus Search Console, „Ähnliche Fragen“, Foren, Support und Interviews.
4. **Entität überall gleich:** Inventar aller Profile (Vorlage in `geo.md`), gleicher Name, gleiche Kurzbeschreibung, gleicher Link, `Organization` mit `sameAs`.
5. **Präsenz dort, wo die Plattformen zitieren:** Store- und Verzeichniseinträge, Vergleichs- und Presseartikel, ehrliche Beteiligung in Foren und auf Reddit, Wikipedia/Wikidata nur bei echter Relevanz. Keine Fake-Accounts, keine gekauften Bewertungen, keine verdeckte Eigenwerbung.
6. **Bing nicht vergessen:** Webmaster Tools, Sitemap, IndexNow. Copilot nutzt Bing, und ChatGPT-Zitate überschneiden sich laut Anbieterdaten stark mit Bing-Ergebnissen.

### 4. Umsetzen und testen
- Mit Repo-Zugriff direkt im Code arbeiten, auf einem eigenen Branch. Lint, Tests und Build laufen lassen.
- Tests ergänzen, die Abweichungen abfangen (Beispiele in `muster.md`).
- Statische Seiten lokal ansehen (Handybreite, keine Konsolenfehler, kein seitliches Scrollen).
- **Inhalte mit Gesundheits- oder Rechtsaussagen erst als Entwurf vorlegen** und freigeben lassen, dann einbauen.

### 5. Deployen und prüfen
- Vor dem Deploy klären, **was mit live geht**. Liegen auf dem Hauptbranch noch andere, unveröffentlichte Änderungen, die Person fragen.
- **Den Deploy selbst prüfen, nicht nur die Erfolgsmeldung.** Typische Fallen, alle schon vorgekommen:
  - Ein Neu-Deploy veröffentlicht den alten Stand („All files already uploaded“), weil der falsche Ordner, ein altes ZIP oder ein Dashboard-„Retry“ genutzt wurde.
  - Nur `dist/` hochladen: Functions und `netlify.toml` (Header, Weiterleitungen) gehen verloren.
  - Ein frischer `git clone` holt den **Standard-Branch des Repos**. Der ist nicht immer `main`.
  - Ein anderes Programm auf dem Rechner hat zwischendurch gebaut und deployt.
- Belastbare Prüfpunkte: Name des ausgelieferten Haupt-Bundles gegen den eigenen Build, Zahl neuer Dateien, Header- und Redirect-Regeln, Functions, Statuscodes der ersten Abrufe.
- Danach: GitHub und Live-Stand angleichen.

### 6. Bekannt machen und messen
- Search Console: Sitemap (neu) einreichen, wichtigste neue URLs unter „URL-Prüfung“ → „Indexierung beantragen“.
- Bing Webmaster Tools: Import aus der Search Console (Copilot nutzt den Bing-Index).
- Monatliche Messung nach `messung.md`, ergänzt um die offiziellen Berichte (Search Console: generative KI, Bing: AI Performance). Aussagen erst über mehrere Monate.

## Leitplanken für Gesundheits-, Finanz- und Rechtsthemen (YMYL)

- Keine Heil-, Wirkungs- oder Renditeversprechen. In Deutschland u. a. Heilmittelwerbegesetz (HWG), EU-Health-Claims-Verordnung 1924/2006, UWG bei Vergleichen. Die Anwendbarkeit prüft ein Anwalt, nicht der Skill.
- Fachaussagen nur mit Quelle. Vorhandene Redaktions- und Prüfprozesse einhalten.
- Kurzantworten fassen nur zusammen, was im Artikel mit Quelle steht. Unsicherheit bleibt drin.
- Notruf- und Krisenhinweise bleiben oben, auch im Kurztext, weil Antwortmaschinen oft nur ihn zitieren.
- Gesundheitsdaten sind nach DSGVO Art. 9 besonders geschützt. Eine auffindbare Datenschutzseite ist Pflicht und zugleich ein Vertrauenssignal.

## Ausgabeformat
1. Ausgangsmessung (wer wird heute genannt und zitiert) und Befund-Tabelle (technisch, AEO, GEO) mit Priorität
2. Top-Maßnahmen mit Aufwand
3. Umsetzung (Branch, Commits, Tests) oder fertige Snippets
4. Deploy-Anleitung mit Prüfpunkten
5. „Braucht die Person“ (Logins, Freigaben, rechtliche Prüfung)
6. „Nicht verifiziert“

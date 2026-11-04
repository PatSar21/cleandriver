# Leitfaden: Rhythmus-App organisch auffindbar machen

Bekannt (aus `card/src/content.js`): "Rhythmus – Dein Zyklus. Dein Rhythmus." Eine App für Frauen: Kalender, Ernährung, Sport und Zyklus an einem Ort.

Bekannt aus Netlify (Projekt `a-rhythmus`, abgefragt am 2026-11-04 über das Netlify-MCP):
- Hauptdomain **https://rhythmus.app**. Netlify-Projekt-ID `9c93b40d-7e2a-4df5-9ef8-1a8e9355d910`.
- Der Code liegt **nicht in Git**. Deploys laufen per Upload/API (CLI), der Quellcode liegt lokal bei Patrick. Netlify speichert ein Quell-ZIP zum Deploy (im Netlify-Dashboard herunterladbar, nicht über das MCP).
- Letzter Deploy am 2026-10-28: 84 generierte Seiten, davon viele unter `/wissen/…` (z. B. `endometriose-symptome-diagnose`, `heisshunger-vor-der-periode`, `flo-premium-clue-plus-was-kostet-geld`, `fachliche-durchsicht`). Es gibt also schon einen statischen Wissensbereich und eine Seite zur fachlichen Prüfung.
- 37 Redirect-Regeln, **keine Header-Regeln**, 2 Functions (`monats-aufraeumen` als Cron, `monats-experiment` mit Rate-Limit). Framework: von Netlify nicht erkannt.
- Noch nicht geprüft (Live-Seite in dieser Sitzung gesperrt): robots.txt, sitemap.xml, llms.txt, JSON-LD, Meta-Tags, ob die App selbst client-seitig rendert.

**Unbekannt (vor dem Start klären):** Web-App oder nativ, Preis, Sprachen, Analytics/Search Console vorhanden?

## Priorisierte Maßnahmen

| # | Maßnahme | Warum | Aufwand |
|---|---|---|---|
| 1 | Domain `rhythmus.app` ist vorhanden. Prüfen, ob `a-rhythmus.netlify.app` per 301 auf `rhythmus.app` geht und ob überall `rhythmus.app` als Canonical steht. Die Visitenkarte verlinkt seit 2026-11-04 auf `rhythmus.app` | Eine URL je Entität | klein |
| 2 | Startseite und `/wissen/` als statisches HTML prüfen (Rendering-Test in `referenz.md`). Jeder Wissensartikel braucht eine direkte Antwort im ersten Absatz, Autor/Fachprüfung, Datum und Quellen | Ohne HTML-Inhalt kein Ranking und keine Zitate in KI-Antworten | mittel |
| 3 | `robots.txt`, `sitemap.xml`, `llms.txt`, Meta-Tags, `lang="de"`, OG-Bild | Fundament | klein |
| 4 | JSON-LD `WebApplication`/`MobileApplication` + `FAQPage` + `Person`/`Organization` mit `sameAs` (LinkedIn, Visitenkarte) | Entität eindeutig machen | klein |
| 5 | **Fragen-Cluster als Inhalte** (siehe unten), je eine Seite oder Sektion mit direkter Antwort | So werden Seiten in AI Overviews/Perplexity zitierbar | mittel, fortlaufend |
| 6 | Erwähnungen aufbauen: Vergleichsseite "Zyklus-Apps im Vergleich" (fair, inkl. Wettbewerber), Product Hunt, ehrliche Beiträge in passenden Communities, Gastbeiträge mit Fachleuten | Antwortmaschinen empfehlen, was andere Quellen nennen | fortlaufend |
| 7 | Search Console + Bing Webmaster Tools verbinden, AEO-Prompt-Protokoll monatlich | Messen | klein |

## Fragen-Cluster (Entwurf, mit echter Nutzerrecherche validieren)
Recherchequellen: Google "Ähnliche Fragen", Suchvorschläge, Reddit/Foren, Kundeninterviews (Skill `kundeninterview`).
- Was ist Cycle Syncing / zyklusbasiertes Training und wie fange ich an?
- Welche Ernährung passt zu welcher Zyklusphase?
- Wie plane ich Sport nach meinem Zyklus?
- Zyklus-App mit Kalender, Ernährung und Sport in einem – gibt es das?
- Wie sicher sind meine Zyklusdaten in der App? (Datenschutz ist bei Zyklus-Apps ein großes Vertrauensthema)
- Rhythmus vs. andere Zyklus-Apps – was ist der Unterschied?
- Ist Rhythmus kostenlos? Auf welchen Geräten läuft es?

## Leitplanken für Gesundheitsinhalte (YMYL) – bitte ernst nehmen
- **Keine Heil- oder Wirkversprechen** ("lindert PMS", "steigert Fruchtbarkeit", Verhütung). In DE greifen u. a. das Heilmittelwerbegesetz (HWG) und bei Lebensmitteln die EU-Health-Claims-Verordnung 1924/2006. Ob und wie das HWG auf die konkreten Aussagen anwendbar ist, muss ein Anwalt prüfen. Ich kann das nicht verbindlich beurteilen.
- Prüfen, ob Funktionen die App zum **Medizinprodukt** machen könnten (z. B. Diagnose, Verhütungs- oder Fruchtbarkeitsvorhersage) → rechtliche Prüfung, Skill `launch-check-de`.
- Fachaussagen zur Physiologie mit seriösen Quellen belegen oder von einer Fachperson (Gynäkologin, Ernährungswissenschaft) gegenlesen lassen und das sichtbar machen. Das stärkt auch E-E-A-T.
- Zyklusdaten sind Gesundheitsdaten (DSGVO Art. 9). Eine klare, auffindbare Datenschutzseite ist Pflicht und zugleich ein Vertrauens- und AEO-Signal.

## AEO-Messprotokoll (monatlich)
| Datum | Plattform | Frage | Rhythmus erwähnt? | Zitierte URL | Genannte Wettbewerber |
|---|---|---|---|---|---|

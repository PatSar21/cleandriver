# Leitfaden: Rhythmus-App organisch auffindbar machen

Bekannt (aus `card/src/content.js`): "Rhythmus – Dein Zyklus. Dein Rhythmus." Eine App für Frauen: Kalender, Ernährung, Sport und Zyklus an einem Ort. Live unter `https://a-rhythmus.netlify.app`.
**Unbekannt (vor dem Start klären):** Repo/Framework, Web-App oder nativ, Preis, Zielmarkt/Sprachen, eigene Domain geplant?, Analytics vorhanden?

## Priorisierte Maßnahmen

| # | Maßnahme | Warum | Aufwand |
|---|---|---|---|
| 1 | **Eigene Domain** + 301 von `a-rhythmus.netlify.app` | Eine `*.netlify.app`-Subdomain ist als Marke schwach und schwer verlinkbar. Entitätsaufbau braucht eine stabile URL | klein (Kosten Domain) |
| 2 | **Statische Landingpage** (prerendered) vor der App: Was, für wen, Funktionen, FAQ, Gründer, Impressum/Datenschutz | Ohne HTML-Inhalt kein Ranking und keine Zitate in KI-Antworten (siehe Rendering-Test in `referenz.md`) | mittel |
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

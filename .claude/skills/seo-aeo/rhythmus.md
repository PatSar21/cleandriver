# Leitfaden: Rhythmus-App organisch auffindbar machen

Bekannt (aus `card/src/content.js`): "Rhythmus – Dein Zyklus. Dein Rhythmus." Eine App für Frauen: Kalender, Ernährung, Sport und Zyklus an einem Ort.

Bekannt aus Netlify (Projekt `a-rhythmus`, abgefragt am 2026-11-04 über das Netlify-MCP):
- Hauptdomain **https://rhythmus.app**. Netlify-Projekt-ID `9c93b40d-7e2a-4df5-9ef8-1a8e9355d910`.
- Code: privates Repo `PatSar21/rhythmus` (seit 04.11.2026; lokal `~/Desktop/Claude Cowork/rhythmus-v2`). Deploy weiterhin per Upload von `dist`, nicht aus Git. SEO-Doku im Repo: `seo/README.md`. Die Wissensartikel entstehen aus `src/content/wissen.json` über `seo/build-wissen.py`.
- Letzter Deploy am 2026-10-28: 84 generierte Seiten, davon viele unter `/wissen/…` (z. B. `endometriose-symptome-diagnose`, `heisshunger-vor-der-periode`, `flo-premium-clue-plus-was-kostet-geld`, `fachliche-durchsicht`). Es gibt also schon einen statischen Wissensbereich und eine Seite zur fachlichen Prüfung.
- 37 Redirect-Regeln, **keine Header-Regeln**, 2 Functions (`monats-aufraeumen` als Cron, `monats-experiment` mit Rate-Limit). Framework: von Netlify nicht erkannt.
- Stand 04.11.2026 (Code geprüft): robots.txt erlaubt alles, die Sitemap hat 104 URLs, hreflang DE/EN/ES, statische Wissensartikel, Ersatztext für Crawler auf der Startseite. Neu auf Branch `claude/aeo-auffindbarkeit`: llms.txt, JSON-LD für die Startseite und Quellen (`citation`) im Artikel-JSON-LD. Offene Punkte: siehe `seo/README.md` im Rhythmus-Repo.

**Unbekannt (vor dem Start klären):** Web-App oder nativ, Preis, Sprachen, Analytics/Search Console vorhanden?

## Priorisierte Maßnahmen

| # | Maßnahme | Warum | Aufwand |
|---|---|---|---|
| 1 | Domain `rhythmus.app` ist vorhanden. Prüfen, ob `a-rhythmus.netlify.app` per 301 auf `rhythmus.app` geht und ob überall `rhythmus.app` als Canonical steht. Die Visitenkarte verlinkt seit 2026-11-04 auf `rhythmus.app` | Eine URL je Entität | klein |
| 2 | Startseite und `/wissen/` als statisches HTML prüfen (Rendering-Test in `referenz.md`). Jeder Wissensartikel braucht eine direkte Antwort im ersten Absatz, Autor/Fachprüfung, Datum und Quellen | Ohne HTML-Inhalt kein Ranking und keine Zitate in KI-Antworten | mittel |
| 3 | `robots.txt`, `sitemap.xml`, `llms.txt`, Meta-Tags, `lang="de"`, OG-Bild | Fundament | klein |
| 4 | JSON-LD `WebApplication`/`MobileApplication` + `FAQPage` + `Person`/`Organization` mit `sameAs` (LinkedIn, Visitenkarte) | Entität eindeutig machen | klein |
| 5 | **Wissensartikel AEO-tauglich machen** (Abschnitt "AEO-Ergänzungen" unten), Zielfragen aus `01-themenlandkarte.md` | So werden Seiten in AI Overviews/Perplexity zitierbar | mittel, fortlaufend |
| 6 | Erwähnungen aufbauen: Vergleichsseite "Zyklus-Apps im Vergleich" (fair, inkl. Wettbewerber), Product Hunt, ehrliche Beiträge in passenden Communities, Gastbeiträge mit Fachleuten | Antwortmaschinen empfehlen, was andere Quellen nennen | fortlaufend |
| 7 | Search Console + Bing Webmaster Tools verbinden, AEO-Prompt-Protokoll monatlich | Messen | klein |

## Bestehende Wissensbasis nutzen (nicht doppelt bauen)
Im Repo `PatSar21/cleandriver` liegt auf dem Branch `claude/gifted-gauss-5dyjey` unter `docs/rhythmus-wissen/` die redaktionelle Grundlage (Stand 30.09.2026). Noch nicht in `main`:
- `01-themenlandkarte.md` ist die Quelle für die Zielfragen. Keine neuen Fragen erfinden, sondern diese priorisieren.
- `02-quellenhierarchie.md`, `03-redaktionsprozess.md` und `vorlage-artikel.md` legen Prozess und Aufbau jedes Artikels fest.
- **Produktlinie: kein Cycle Syncing.** Rhythmus passt Training und Ernährung nicht an Zyklusphasen an (Evidenz schwach, siehe `05-…`). AEO-Inhalte dürfen das nicht unterlaufen. Fragen wie "Welche Ernährung passt zu welcher Phase?" werden ehrlich beantwortet ("Die Studienlage ist dünn …") und nicht mit Phasen-Plänen.
- **Widerspruch zuerst klären:** Laut `03-redaktionsprozess.md` werden keine medizinischen Inhalte veröffentlicht, solange die Fachprüfung nicht besetzt ist. Der Netlify-Deploy vom 28.10.2026 enthält aber viele `/wissen/`-Seiten (z. B. Endometriose, Herzinfarkt-Anzeichen). Ob diese fachlich geprüft sind, ist hier nicht bekannt, bitte Patrick fragen. Ungeprüfte Gesundheitsinhalte für Reichweite zu optimieren, verstärkt das Risiko.

## AEO-Ergänzungen zur Artikelvorlage
Die Vorlage passt schon gut zu AEO. Ergänzen:
1. **H1/Titel als Frage** in der Sprache der Nutzerinnen ("Woran erkenne ich Endometriose?").
2. **"Kurz gesagt"** = die direkte Antwort in 40–60 Wörtern, ohne Einleitung, mit ehrlicher Unsicherheit. Diesen Abschnitt zitieren Antwortmaschinen am ehesten.
3. Zwischenüberschriften ebenfalls als Fragen, Warnzeichen als Liste.
4. Sichtbare Angaben (Autorin, Fachprüfung, Prüfdatum, Quellen) zusätzlich als JSON-LD:
```json
{
  "@context": "https://schema.org",
  "@type": "MedicalWebPage",
  "headline": "TITEL",
  "url": "https://rhythmus.app/wissen/SLUG/",
  "inLanguage": "de",
  "author": { "@type": "Person", "name": "AUTORIN" },
  "reviewedBy": { "@type": "Person", "name": "FACHPERSON", "jobTitle": "QUALIFIKATION" },
  "lastReviewed": "JJJJ-MM-TT",
  "datePublished": "JJJJ-MM-TT",
  "publisher": { "@type": "Organization", "name": "Rhythmus", "url": "https://rhythmus.app/" }
}
```
`reviewedBy` nur setzen, wenn die Prüfung tatsächlich stattgefunden hat.
5. Interne Links: jeder Artikel → passende App-Funktion und 2–3 verwandte Artikel. `/wissen/` als Hub-Seite.
6. Vergleichsseiten wie `flo-premium-clue-plus-was-kostet-geld`: nur prüfbare Fakten mit Datum und Quelle, weil Preise sich ändern. Fair formulieren (UWG, vergleichende Werbung, rechtlich prüfen lassen).

## Leitplanken für Gesundheitsinhalte (YMYL) – bitte ernst nehmen
- **Keine Heil- oder Wirkversprechen** ("lindert PMS", "steigert Fruchtbarkeit", Verhütung). In DE greifen u. a. das Heilmittelwerbegesetz (HWG) und bei Lebensmitteln die EU-Health-Claims-Verordnung 1924/2006. Ob und wie das HWG auf die konkreten Aussagen anwendbar ist, muss ein Anwalt prüfen. Ich kann das nicht verbindlich beurteilen.
- Prüfen, ob Funktionen die App zum **Medizinprodukt** machen könnten (z. B. Diagnose, Verhütungs- oder Fruchtbarkeitsvorhersage) → rechtliche Prüfung, Skill `launch-check-de`.
- Fachaussagen zur Physiologie mit seriösen Quellen belegen oder von einer Fachperson (Gynäkologin, Ernährungswissenschaft) gegenlesen lassen und das sichtbar machen. Das stärkt auch E-E-A-T.
- Zyklusdaten sind Gesundheitsdaten (DSGVO Art. 9). Eine klare, auffindbare Datenschutzseite ist Pflicht und zugleich ein Vertrauens- und AEO-Signal.

## GEO-Plan für Rhythmus (Stand 06.11.2026)

Grundlage: `geo.md`. Das Fundament (statische Wissensseiten, FAQ, „Kurz gesagt“, JSON-LD mit Quellen, Search Console, Bing) steht. GEO heißt jetzt: **eigenständig sein und dort präsent sein, wo die KI-Dienste ihre Quellen holen.**

| # | Schritt | Stand | Nächste Maßnahme |
|---|---|---|---|
| 1 | Übernehmbar schreiben | erledigt (Kurz gesagt DE/EN/ES, Fragen als Überschriften, FAQPage) | nichts zerhacken oder „für KI“ umschreiben, Google rät davon ab |
| 2 | Echte Fragen | 20 Messfragen, Themenlandkarte | Fragen aus der Search Console (Leistung → Suchanfragen) und der Ausgangsmessung nachziehen |
| 3 | **Eigene Daten** | Mythen-Check, „Was wir geändert haben“, Studienbewertung | **Stärkster Hebel:** die anonymen Ergebnisse der **Monats-Experimente** (ja/nein/unklar, ab 30 Abgaben) als statische Seite je Experiment veröffentlichen, mit Methode und dem Hinweis „keine Studie, Teilnahme nicht zufällig, Mehrfachabgaben möglich“. Vorher den Datenschutztext (Abschnitt 4a) prüfen. |
| 4 | Entität gleich halten | Website, JSON-LD und Visitenkarte zeigen auf rhythmus.app | Inventar ausfüllen (Vorlage `geo.md`): App Store „Rhythmus – Zyklus & Training“, Google Play, AlternativeTo, Presseseite, LinkedIn. Eine Kurzbeschreibung festlegen und überall gleich verwenden. |
| 5 | Zitate verfolgen | Messplan `seo/aeo-messung.md`, Erinnerung 01.12. | dazu Search Console (Bericht zu generativer KI, falls freigeschaltet) und Bing „AI Performance“ |
| 6 | Ausgangsmessung | geplant 01.12.2026 | Wettbewerber und zitierte Fremdquellen mitschreiben, daraus die Off-Site-Liste ableiten |

**Off-Site, ehrlich und offen gekennzeichnet:**
- AlternativeTo: Ein Eintrag liegt als Entwurf auf Patricks Mac (`reichweite/AlternativeTo-Eintrag.txt`, nicht im Repo). Mit der festgelegten Kurzbeschreibung abschicken.
- Presse: Anschreiben liegen in `reichweite/`. Aufhänger mit Neuigkeitswert: Datenschutz ohne Konto, Studienbewertung, später Ergebnisse der Monats-Experimente.
- Reddit und Foren: nur dort, wo Patrick ohnehin hilfreich antwortet, mit offengelegter Rolle als Entwickler. Keine Linkstreuung, Subreddit-Regeln lesen.
- Wikipedia/Wikidata: derzeit **nicht**. Ohne unabhängige Berichterstattung fehlt die Relevanz, und Selbsteinträge gelten als Interessenkonflikt.
- Fachliche Durchsicht: Jede gewonnene Fachperson (mit Zustimmung namentlich genannt) stärkt das Vertrauen von Menschen und KI-Diensten.

## AEO-Messprotokoll (monatlich)
Die 20 festen Fragen, Messregeln und Kennzahlen stehen im Rhythmus-Repo unter `seo/aeo-messung.md` (seit 04.11.2026). Die Tabelle unten ist nur die Kurzform.

| Datum | Plattform | Frage | Rhythmus erwähnt? | Zitierte URL | Genannte Wettbewerber |
|---|---|---|---|---|---|

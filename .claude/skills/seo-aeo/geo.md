# GEO: als vertrauenswürdige Quelle in KI-Antworten auftauchen

**Stand der Recherche:** 06.11.2026, über Websuche. Die Primärseiten von Google (developers.google.com) und arXiv waren aus der Arbeitsumgebung gesperrt. Was unten als offizielle Aussage steht, stammt deshalb aus mehreren übereinstimmenden Fachberichten über diese Seiten. **Vor jeder Anwendung an der Primärquelle nachlesen**, denn das Feld ändert sich monatlich.

## Begriffe

- **SEO:** in Suchergebnissen gefunden und gerankt werden.
- **AEO (Answer Engine Optimization):** die genaue Antwort auf eine konkrete Frage sein. Ziel ist **Präzision**.
- **GEO (Generative Engine Optimization):** von generativen Systemen (ChatGPT, Perplexity, Gemini, Copilot, Claude, Google KI-Übersicht und AI Mode) als vertrauenswürdige Quelle **genannt und zitiert** werden, auch bei offenen Fragen wie „Welche App ist gut für …?“. Ziel ist **Präsenz**. Ein großer Teil davon entsteht außerhalb der eigenen Website.

Die Begriffe stammen aus der Praxis, nicht aus Standards. Google selbst schreibt in seinem Leitfaden sinngemäß, dass AEO und GEO „immer noch SEO“ sind.

## Was offiziell gesagt wird

### Google (Leitfaden „Optimizing your website for generative AI features on Google Search“, laut Berichten veröffentlicht am 15.05.2026)
URL: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

- **Grundlage ist normales SEO.** Die KI-Funktionen beruhen auf den Kern-Ranking- und Qualitätssystemen der Suche.
- **Wichtigster Hebel:** einzigartige, hilfreiche Inhalte, die nicht austauschbar sind („non-commodity“). Nichts recyceln, was es schon gibt, und nichts veröffentlichen, was eine KI ohnehin erzeugen könnte. Google nennt das wirksamer als jeden anderen Tipp im Leitfaden.
- **Voraussetzung:** Die Seite ist indexiert und darf mit Snippet erscheinen. Laut Berichten muss die Website zusätzlich in der Search Console für generative KI-Funktionen zugelassen sein. Rollout und Standardwert dieser Einstellung sind in den Quellen widersprüchlich, bitte prüfen.
- **„Mythbusting“, für Googles KI-Funktionen nicht nötig:** Inhalte in kleine Häppchen zerlegen („chunking“), spezielles Schema-Markup nur für KI, `llms.txt`, eigens für KI umgeschriebene Texte. Strukturierte Daten bleiben laut Google für SEO und Rich Results nützlich. Zu `llms.txt` hieß es laut Berichten im Juni 2026: schadet und nützt dem Google-Ranking nicht, für andere Dienste darf man sie weiter pflegen.
- **Messung:** ein Bericht zu generativer KI in der Search Console (laut Berichten seit Juni 2026, schrittweise ausgerollt). Klicks aus KI-Übersicht und AI Mode zählen im Leistungsbericht unter „Web“.
- `Google-Extended` steuert Training und Gemini-Grounding, **nicht** die Google-Suche und ihre KI-Funktionen.

### Microsoft Bing / Copilot
- **Bericht „AI Performance“ in Bing Webmaster Tools** (öffentliche Vorschau seit Februar 2026): Zitate, zitierte Seiten und Beispiel-Suchanfragen aus Copilot und KI-Zusammenfassungen in Bing. Die Daten sind eine Stichprobe und sagen nichts über Ranking aus.
- Laut einer Anbieteranalyse stimmen viele ChatGPT-Zitate mit Bings Top-Ergebnissen überein. Eine **saubere Bing-Indexierung** (Webmaster Tools, Sitemap, IndexNow) ist deshalb wahrscheinlich auch für ChatGPT relevant. Das ist ein Hinweis, kein Beleg.

### Crawler der KI-Anbieter (Details in `referenz.md`)
- OpenAI: `OAI-SearchBot` (ChatGPT-Suche), `ChatGPT-User` (Abruf auf Anfrage), `GPTBot` (Training). Getrennt steuerbar.
- Anthropic: `Claude-SearchBot`, `Claude-User`, `ClaudeBot` (Training). Getrennt steuerbar. Alte Namen wie `Claude-Web` und `anthropic-ai` sind veraltet.
- Perplexity: `PerplexityBot` (Index), `Perplexity-User` (Abruf auf Anfrage, beachtet `robots.txt` laut mehreren Quellen nicht). Prüfen, ob CDN oder WAF die Bots blockt.

## Was Forschung und Datenanalysen zeigen

| Befund | Quelle | Belastbarkeit |
|---|---|---|
| Zitate fremder Quellen, Statistiken und wörtliche Zitate im Text erhöhten die Sichtbarkeit in generierten Antworten um bis zu rund 40 %. Bei schwächer platzierten Seiten wirkte es stärker. | Aggarwal et al., „GEO: Generative Engine Optimization“, KDD 2024 (arXiv 2311.09735) | Begutachtete Studie, aber **kontrollierte Experimente**. Für echte Websites eine Obergrenze, keine Zusage. Einzelwerte pro Methode in Blogs sind nicht am Paper geprüft. |
| Die Plattformen zitieren sehr unterschiedliche Quellen, die Überschneidung ist gering (genannt: rund 11 % gemeinsame Domains bei ChatGPT und Perplexity). | Analysen großer Zitat-Datensätze, 2026 | Anbieterdaten, Methodik unterschiedlich. Die Richtung ist plausibel, die Zahlen nicht. |
| Perplexity zitiert viel Reddit, Bewertungs- und Vergleichsseiten und gewichtet Aktualität. ChatGPT stützt sich stark auf Wikipedia und Bing-nahe Ergebnisse. | dieselben Analysen | Anbieterdaten |
| Viele Zitate in KI-Übersichten stammen von Seiten außerhalb der organischen Top 10. | Anbieteranalysen | Anbieterdaten |
| Eigene Websites und Einträge in Verzeichnissen oder Listings machen einen großen Teil der Zitate aus (genannt: 44 % bzw. 42 %). | Yext-Analyse, Okt. 2025 | Anbieterdaten |
| Ein relevanter Teil der in KI-Antworten zitierten Quellen zu Gesundheit, Politik und Umwelt ist selbst KI-generiert (geschätzt rund 16 %). | Audit-Studie auf arXiv, 2026 | Preprint. Ein Grund mehr, eigene Inhalte mit Primärquellen zu belegen. |

**Folgerung:** Es gibt keine eine GEO-Strategie. Ein solides Fundament (indexierbar, eigenständig, belegt) wirkt überall. Darüber hinaus zahlt sich Präsenz dort aus, wo die jeweilige Plattform ihre Quellen holt.

## Die sechs Schritte, geprüft

Diese Gliederung stammt aus einer Infografik von CiteRank, einem Anbieter. Sie ist als Struktur brauchbar, die Bewertung unten ist meine.

| # | Schritt | Bewertung | Umsetzung |
|---|---|---|---|
| 1 | **So schreiben, dass KI es übernehmen kann:** Antwort zuerst, Fragen als Zwischenüberschriften, `FAQPage` | Gut für Nutzer und für Antwortmaschinen. Für **Google** laut Leitfaden kein eigener Hebel (kein „chunking“, kein KI-Markup nötig). Kein Texte-Zerhacken nur für KI. | „Kurz gesagt“, Fragen als `<h2>`/`<h3>`, statische FAQ (siehe `muster.md`) |
| 2 | **FAQs, die Leute wirklich brauchen:** „Ähnliche Fragen“, AlsoAsked, Reddit | Sinnvoll. Grundlage sind echte Fragen, keine erfundenen Deko-FAQs. | Fragen aus Search Console, „Ähnliche Fragen“, Foren, Support-Mails und Interviews. Vor Werkzeugen wie AlsoAsked deren Bedingungen prüfen. |
| 3 | **Sagen, was sonst niemand hat:** eigene Daten, eigene Sicht, unveröffentlichte Auswertungen | **Am besten belegt**, auch durch Google („non-commodity“) und das GEO-Paper (Statistiken, Quellen) | eigene Auswertungen (anonym, mit Methode), Vergleiche nach eigener Prüfung, Fallbeispiele, Primärquellen statt Nacherzählung |
| 4 | **Entität überall gleich halten:** ein Name, eine Beschreibung, eine Positionierung | Plausibel, wird von vielen Praktikern genannt. Ein harter Beleg für KI-Sichtbarkeit fehlt. Kostet wenig und hilft Menschen ohnehin. | Inventar aller Profile (siehe unten), `Organization`-JSON-LD mit `sameAs`, gleiche Kurzbeschreibung überall |
| 5 | **KI-Zitate neben Rankings verfolgen** | Notwendig, um überhaupt etwas zu wissen | Search Console (generative KI), Bing „AI Performance“, eigene feste Fragenliste (`messung.md`), optional Tools |
| 6 | **Zuerst die KI-Sichtbarkeit prüfen:** Marke, Wettbewerber, Kernthemen | Richtig, als Ausgangsmessung | erster Durchlauf von `messung.md` **vor** den Maßnahmen, Wettbewerber mitprotokollieren |

## Präsenz außerhalb der eigenen Website (Off-Site-GEO)

Nur ehrliche, offen gekennzeichnete Beiträge. Keine Fake-Accounts, keine gekauften Bewertungen, keine verdeckte Eigenwerbung. Das ist unlauter, verstößt gegen Plattformregeln und fällt auf.

| Ort | Wann sinnvoll | Regeln |
|---|---|---|
| **Verzeichnisse und Store-Einträge** (App Store, Google Play, AlternativeTo, Branchenverzeichnisse, Google-Unternehmensprofil bei Ortsbezug) | immer | gleiche Kurzbeschreibung, gleicher Name, Link auf die Hauptdomain |
| **Vergleichs- und Testartikel Dritter, Presse, Podcasts** | wenn es echten Neuigkeitswert gibt (eigene Daten, neue Funktion) | Pressematerial bereitstellen, Fakten prüfbar machen |
| **Reddit und Foren** | wenn man ohnehin etwas Hilfreiches beizutragen hat | erst teilnehmen, dann ggf. erwähnen, eigene Rolle offenlegen, Regeln jedes Subreddits lesen, keine Linkstreuung |
| **Wikipedia / Wikidata** | nur bei echter Relevanz mit unabhängigen Belegen | keine Selbsteinträge zu Werbezwecken (Interessenkonflikt), Löschung droht. Im Zweifel weglassen. |
| **Bewertungen** | echte Nutzer um ehrliche Bewertungen bitten | keine Anreize gegen gute Bewertungen, nichts vorformulieren |
| **Fachleute** | Durchsicht, Zitate, Gastbeiträge | nur mit Zustimmung namentlich nennen |

## Entitäts-Inventar (Vorlage)

| Ort | URL | Name exakt | Kurzbeschreibung exakt | Link auf Hauptdomain | Stand geprüft |
|---|---|---|---|---|---|
| Website `<title>` / Startseite | | | | – | |
| JSON-LD `Organization` / `SoftwareApplication` | | | | | |
| App Store | | | | | |
| Google Play | | | | | |
| Verzeichnisse (z. B. AlternativeTo) | | | | | |
| Social-Profile | | | | | |
| Presseseite / Pressemappe | | | | | |
| persönliche Profile der Gründer | | | | | |

## Werkzeuge zur Beobachtung (optional, kostenpflichtig)

Oft genannt: Ahrefs Brand Radar, Semrush AI Visibility Toolkit, Profound. Preise und Umfang sind in den Quellen widersprüchlich und ändern sich, bitte beim Anbieter nachsehen. Für kleine Projekte reichen meist die kostenlosen Berichte von Google und Bing plus die eigene Fragenliste.

## Quellen (Stand 06.11.2026, über Websuche gefunden)

Offiziell und Forschung:
- Google Search Central: Optimizing your website for generative AI features on Google Search: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Aggarwal et al.: GEO: Generative Engine Optimization (KDD 2024): https://arxiv.org/abs/2311.09735
- Perplexity Crawler-Dokumentation: https://docs.perplexity.ai/docs/resources/perplexity-crawlers.md
- Audit KI-generierter Quellen (Preprint 2026): https://arxiv.org/pdf/2605.23684

Berichterstattung (sekundär):
- Search Engine Land: Google publishes guide on optimizing for generative AI features: https://searchengineland.com/google-publishes-guide-on-optimizing-for-generative-ai-features-477671
- Search Engine Land: Google says llms.txt files won't harm or help your search rankings: https://searchengineland.com/google-says-llms-txt-files-wont-harm-or-help-your-search-rankings-480264
- Search Engine Journal: Google's New AI Search Guide Calls AEO And GEO "Still SEO": https://www.searchenginejournal.com/googles-new-ai-search-guide-calls-aeo-and-geo-still-seo/575026/
- Search Engine Land: Search Console AI performance reports and controls: https://searchengineland.com/google-search-console-ai-performance-reports-and-controls-to-block-your-content-in-ai-responses-479298
- Search Engine Roundtable: Anthropic updates crawler docs: https://www.seroundtable.com/anthropic-updates-its-crawler-docs-40978.html
- Search Influence: Bing AI Performance Report: https://www.searchinfluence.com/blog/bing-ai-performance-report-copilot-citations/

Anbieterdaten (mit Vorsicht):
- 5WPR: State of AI Citations 2026: https://www.5wpr.com/research/state-of-ai-citations-2026/
- Exploding Topics: Semrush AI Visibility Toolkit vs Ahrefs Brand Radar: https://explodingtopics.com/blog/ai-visibility-vs-brand-radar

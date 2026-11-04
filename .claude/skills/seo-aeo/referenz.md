# SEO/AEO-Referenz

> Stand: Wissen bis ca. Mitte 2026, **nicht live geprüft**. Crawler-Namen und deren Zweck vor jeder Änderung an `robots.txt` in der offiziellen Doku des Anbieters nachlesen. Anbieter fügen regelmäßig neue Bots hinzu oder benennen sie um.

## KI-Crawler (robots.txt)

| Anbieter | User-Agent | Zweck (laut Anbieter, prüfen) | Empfehlung für Auffindbarkeit |
|---|---|---|---|
| Google | `Googlebot` | Suche inkl. AI Overviews / AI Mode | erlauben |
| Google | `Google-Extended` | Steuert Nutzung für Gemini-Training/Grounding, nicht das Such-Ranking | Geschmackssache |
| Microsoft | `Bingbot` | Bing-Suche, auch Grundlage für Copilot. Ob ChatGPT Search Bing-Daten nutzt, ist nicht verifiziert | erlauben |
| OpenAI | `OAI-SearchBot` | ChatGPT-Suche | erlauben |
| OpenAI | `ChatGPT-User` | Abruf, wenn Nutzer:innen in ChatGPT eine Seite anfragen | erlauben |
| OpenAI | `GPTBot` | Training | Geschmackssache |
| Anthropic | `Claude-SearchBot`, `Claude-User` | Suche / Abruf auf Nutzeranfrage | erlauben |
| Anthropic | `ClaudeBot` | Training | Geschmackssache |
| Perplexity | `PerplexityBot`, `Perplexity-User` | Index / Abruf auf Nutzeranfrage | erlauben |
| Apple | `Applebot` / `Applebot-Extended` | Siri/Spotlight bzw. Training-Opt-out | erlauben / Geschmackssache |

"Geschmackssache": Wer Trainings-Crawler blockiert, verliert vermutlich nichts in der Live-Suche. Ob ein erlaubtes Training die spätere Bekanntheit der Marke in Modellen erhöht, ist plausibel, aber nicht belegt.

Beispiel (maximale Auffindbarkeit):
```
User-agent: *
Allow: /
Disallow: /app/        # eingeloggte Bereiche, Nutzerdaten
Sitemap: https://DOMAIN/sitemap.xml
```

## JavaScript-Rendering
Googlebot rendert JavaScript. Für mehrere KI-Crawler wurde öffentlich berichtet, dass sie kein JS ausführen und nur das initiale HTML lesen. Das ist eine Beobachtung aus Analysen Dritter, keine offizielle Garantie, also aktuell prüfen. Fazit: Öffentliche Marketing-/FAQ-Seiten sollten als statisches HTML ausgeliefert werden, über SSG, Prerendering oder eine separate statische Landingpage.

Schnelltest:
```bash
curl -sA "OAI-SearchBot" https://DOMAIN/ | sed 's/<[^>]*>//g' | tr -s ' \n' | head -c 1500
```
Ist hier kein sinnvoller Text zu sehen, sehen Bots ohne JS die Seite leer.

## llms.txt (Vorschlag, kein Standard)
Spezifikation: llmstxt.org. Format: Markdown im Root.
```
# Produktname
> Ein Satz, was es ist und für wen.

Kurzer Absatz mit Kernfakten (Plattformen, Preis, Sprache, Hersteller).

## Seiten
- [Funktionen](https://DOMAIN/funktionen): ...
- [FAQ](https://DOMAIN/faq): ...
- [Datenschutz](https://DOMAIN/datenschutz): ...
```

## JSON-LD-Vorlagen
Nur Felder verwenden, die wahr und auf der Seite sichtbar sind. Platzhalter in GROSSBUCHSTABEN ersetzen oder löschen.

App:
```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "NAME",
  "url": "https://DOMAIN/",
  "description": "BESCHREIBUNG",
  "applicationCategory": "HealthApplication",
  "operatingSystem": "Web",
  "inLanguage": "de",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "EUR" },
  "author": { "@type": "Person", "name": "Patrick Bedri Sarpen", "url": "https://VISITENKARTE/" }
}
```
Bei nativen Apps `MobileApplication` mit `operatingSystem` "iOS"/"Android" und App-Store-URL in `sameAs` verwenden.

FAQ (Google zeigt FAQ-Rich-Results seit 2023 nur noch für ausgewählte autoritative Seiten an, prüfen. Als maschinenlesbare Frage-Antwort-Struktur bleibt sie trotzdem sinnvoll):
```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "FRAGE?",
    "acceptedAnswer": { "@type": "Answer", "text": "DIREKTE ANTWORT." }
  }]
}
```

## Validierung
- Google Rich Results Test, Schema.org Validator (Patrick im Browser)
- Search Console → URL-Prüfung → "Live-URL testen" zeigt das gerenderte HTML
- Bing Webmaster Tools; IndexNow für schnelle Benachrichtigung bei Änderungen (wird u. a. von Bing unterstützt)

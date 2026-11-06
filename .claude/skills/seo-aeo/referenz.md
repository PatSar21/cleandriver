# SEO/AEO/GEO-Referenz

> Stand: Recherche vom 06.11.2026 über Websuche (Primärseiten der Anbieter waren aus der Arbeitsumgebung nicht abrufbar). Crawler-Namen und deren Zweck vor jeder Änderung an `robots.txt` in der offiziellen Doku des Anbieters nachlesen. Anbieter fügen regelmäßig neue Bots hinzu oder benennen sie um.

## KI-Crawler (robots.txt)

| Anbieter | User-Agent | Zweck (laut Anbieter, prüfen) | Empfehlung für Auffindbarkeit |
|---|---|---|---|
| Google | `Googlebot` | Suche inkl. AI Overviews / AI Mode | erlauben |
| Google | `Google-Extended` | Training und Gemini-Grounding. Hat laut Google **keinen** Einfluss auf die Suche, auch nicht auf KI-Übersicht/AI Mode | Geschmackssache |
| Microsoft | `Bingbot` | Bing-Suche, Grundlage für Copilot. ChatGPT-Zitate überschneiden sich laut Anbieterdaten stark mit Bing-Ergebnissen (nicht offiziell bestätigt) | erlauben |
| OpenAI | `OAI-SearchBot` | ChatGPT-Suche | erlauben |
| OpenAI | `ChatGPT-User` | Abruf, wenn Nutzer:innen in ChatGPT eine Seite anfragen | erlauben |
| OpenAI | `GPTBot` | Training | Geschmackssache |
| Anthropic | `Claude-SearchBot`, `Claude-User` | Suche / Abruf auf Nutzeranfrage | erlauben |
| Anthropic | `ClaudeBot` | Training. Alte Namen `Claude-Web`, `anthropic-ai` sind veraltet und wirken nicht mehr | Geschmackssache |
| Perplexity | `PerplexityBot`, `Perplexity-User` | Index / Abruf auf Nutzeranfrage. `Perplexity-User` beachtet `robots.txt` laut mehreren Quellen nicht | erlauben, CDN/WAF nicht blocken lassen |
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

## Google: Steuerung und Berichte für KI-Funktionen
- Erscheinen in KI-Übersicht und AI Mode setzt Indexierung und Snippet-Berechtigung voraus. `nosnippet` und `max-snippet` begrenzen daher auch die Nutzung in KI-Funktionen. Genaue Wirkung bei Google nachlesen.
- Search Console: Bericht zu generativer KI (seit Mitte 2026 schrittweise) und eine Einstellung zu generativer KI unter „Einstellungen“ (laut Berichten im Test, Rollout und Standardwert widersprüchlich, prüfen).
- Bing Webmaster Tools: Bericht „AI Performance“ (Zitate in Copilot und Bing-KI-Zusammenfassungen, Stichprobe).

## llms.txt (Vorschlag, kein Standard)
Spezifikation: llmstxt.org. Format: Markdown im Root. **Google nutzt die Datei laut eigener Aussage nicht** (weder Vor- noch Nachteil). Für andere Dienste und Agenten freiwillig, der Nutzen ist unbelegt.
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
  "author": { "@type": "Organization", "name": "ANBIETER", "url": "https://DOMAIN/" }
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
- Google Rich Results Test, Schema.org Validator (im Browser, durch die Person)
- Search Console → URL-Prüfung → "Live-URL testen" zeigt das gerenderte HTML
- Bing Webmaster Tools; IndexNow für schnelle Benachrichtigung bei Änderungen (wird u. a. von Bing unterstützt)

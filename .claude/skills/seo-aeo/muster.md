# Erprobte Bausteine

Aus einem echten Projekt übernommen (Vite/React-App mit statischen Wissensseiten, Deploy auf Netlify). Bei anderen Stacks gilt das Prinzip, die Umsetzung muss angepasst werden.

## 1. „Kurz gesagt“: direkte Antwort am Seitenanfang

Antwortmaschinen zitieren am liebsten eine direkte Antwort in den ersten Sätzen. Erzählende Einstiege („Es ist selten der Wunsch nach Brokkoli …“) bleiben stehen, darüber kommt ein Kasten.

**Regeln für den Text:**
- Erster Satz = direkte Antwort auf die Frage, die jemand eintippt („Ja.“, „Meist ist es Wasser, kein Fett.“).
- 40–70 Wörter, ohne HTML-Markup.
- Nur Aussagen und Zahlen, die im Artikel mit Quelle stehen. Keine neue Behauptung.
- Unsicherheit benennen, wo der Artikel sie benennt („Belegt ist das nicht“, „ist umstritten“).
- Arzt- oder Notrufhinweise bleiben drin.
- Übersetzungen nutzen die Begriffe der jeweiligen übersetzten Seite, und jede Zahl wird gegen den übersetzten Text geprüft.

**Ablauf:** Entwürfe als Markdown zum Gegenlesen vorlegen. Je Text: die Suchfrage, der Entwurf und die Abschnitte im Artikel, auf die er sich stützt. Erst nach Freigabe einbauen.

**Technik:**
- Ein Feld `kurz` je Artikel in der Inhaltsquelle (z. B. JSON). Bei Übersetzungen eines je Sprache.
- Auf der Website als Kasten direkt unter der `<h1>` (mit `role="note"` und Sprach-Label „Kurz gesagt / In short / En pocas palabras“).
- Im JSON-LD des Artikels als `abstract`.
- In einer App: Gibt es schon eine Zusammenfassungs-Karte, zeigt sie `kurz` und fällt sonst auf den Lead zurück.
- Test: jedes `kurz` vorhanden, 40–70 Wörter, kein `<` oder `&`.

## 2. Statische FAQ-Seite aus derselben Quelle wie die App

Eine Hilfe-Seite, die nur als React-Route existiert, sehen Crawler ohne JavaScript nicht.

- Ein Build-Skript liest die Hilfetexte direkt aus der Quelldatei der App (z. B. per `node --experimental-strip-types` aus einer `.ts`-Datei) und schreibt statische Seiten je Sprache, z. B. `/haeufige-fragen/`, `/en/faq/`, `/es/preguntas-frecuentes/`.
- Die Seiten tragen `FAQPage`-JSON-LD, `hreflang` und Canonical.
- Eingetragen werden sie in Sitemap, Weiterleitungsregeln, `llms.txt`, Crawler-Ersatztext der Startseite und in die Ausnahmen des Service Workers.
- Test: Jede Frage und Antwort der App steht auf der statischen Seite und im JSON-LD. Fehlt etwas, weil die App geändert und das Skript nicht neu gelaufen ist, schlägt der Test fehl.
- Hinweis (prüfen): Google zeigt FAQ-Rich-Results seit 2023 nur noch für wenige autoritative Seiten. Für Antwortmaschinen lohnt die Auszeichnung trotzdem.

## 3. JSON-LD sauber erzeugen

- **Per `json.dumps`/`JSON.stringify` bauen, nie per String-Verkettung.** Sonst landen HTML-Entities (`&amp;`) im JSON, oder Anführungszeichen in Titeln zerbrechen es. `</` als `<\/` escapen.
- `Article` mit: `headline`, `description`, `inLanguage`, `url`, `mainEntityOfPage`, `isPartOf` (WebSite mit `@id`), `author`/`publisher` (Organization mit `@id`), `isAccessibleForFree`, `dateModified`, `abstract`, `citation` (Liste von `CreativeWork` mit `name`, `author`, `publisher`, `url`).
- Startseite: `@graph` mit `WebSite`, `Organization` (`sameAs`: App Store, Play Store, Profile) und `SoftwareApplication`.
- Ein JSON-LD-`<script>` wird nicht ausgeführt und braucht deshalb keinen CSP-Hash.
- Test im Build: Jeder JSON-LD-Block auf jeder Seite lässt sich als JSON lesen.

## 4. llms.txt aus den Inhaltsdaten

- Wird im selben Build-Skript erzeugt wie die Artikel, damit sie nie veraltet.
- Aufbau: `# Name`, `> Ein Satz`, wenige Fakten-Stichpunkte (nur was auch auf der Seite steht), dann Abschnitte mit Links: App, Wissen (jeder Artikel mit Kurzbeschreibung), andere Sprachen, Optional (Hilfe, Presse, Datenschutz, Impressum).
- Keine Behauptung, die die Seite selbst nicht macht. Beispiel: nicht „fachlich geprüft“ schreiben, wenn die Seite nur „Fachleute gesucht“ sagt.

## 5. Deploy: was schiefging und wie man es erkennt

| Symptom bei Netlify | Ursache | Abhilfe |
|---|---|---|
| „All files already uploaded by a previous deploy“, gleicher Bundle-Name wie vorher | alter Ordner oder ZIP hochgeladen, oder Dashboard-„Retry“ der letzten Quelle | auf dem Rechner aus dem Repo bauen und von dort deployen, alte Deploy-Ordner löschen |
| „Deploy canceled“ nach 1 Sekunde | Deploy-Ordner existiert nicht (falsches Repo/Verzeichnis) | Terminal-Ausgabe lesen lassen, Pfad prüfen |
| neue Seiten da, aber ein geändertes Asset fehlt | `git clone` hat den Standard-Branch geholt, nicht `main` | `git checkout main`, erneut deployen, Standard-Branch auf GitHub umstellen |
| unerwarteter Deploy mit neuem Bundle | ein anderes Programm/eine andere Sitzung hat gebaut (z. B. Release-Skript mit Versionssprung) | `git log origin/main..HEAD` auf dem Rechner, Commits nach GitHub bringen |
| „No header rules processed“, obwohl `netlify.toml` Header hat | nur `dist/` hochgeladen | Ordner mit `dist/`, `netlify.toml` und Functions deployen |

**Verlässliche Prüfung nach jedem Deploy:** Name des Haupt-Bundles in den Zugriffsprotokollen gegen den lokalen Build abgleichen, „N new files uploaded“ lesen und mit `curl … | grep` ein konkretes neues Merkmal live prüfen.

**Hilfe für Menschen am Terminal:** Befehle einzeln geben. `npx -y` verwenden, damit keine Rückfrage den nächsten eingefügten Befehl verschluckt. Ausgabe immer kopieren und schicken lassen, denn „ist ausgeführt“ allein sagt nichts.

# Schreiberei München — Website (Bar Tatar & Tohru)

Statische Website, gehostet auf Vercel, Repo: `supersmail3000/tohru-nakamura-website`.
Kein Build-Schritt. Push auf `main` = Deploy. Kommunikation mit Smail auf Deutsch.

## Seiten

| URL          | Datei              | CSS                      | JS                      | Sprache  |
|--------------|--------------------|--------------------------|-------------------------|----------|
| `/`          | `index.html`       | `landing-styles.css`     | –                       | DE       |
| `/tohru`     | `tohru.html`       | `styles.css`             | `script.js`             | EN       |
| `/tohru/de`  | `tohru-de.html`    | `styles.css`             | `script.js`             | DE (Sie) |
| `/bar-tatar` | `schreiberei.html` | `schreiberei-styles.css` | `schreiberei-script.js` | DE (Du)  |
| `/bar-tatar/en` | `schreiberei-en.html` | `schreiberei-styles.css` | `schreiberei-script.js` | EN |

Rewrites/Redirects in `vercel.json`. Die Restaurantseiten sind Single-Page-Apps mit Hash-Navigation
(`#reserve`, `#menu`, `#events`, `#origin`, `#gift`, `#contact`, `#newsletter`, `#impressum`, `#datenschutz`).
Impressum und Datenschutz stehen als Abschnitte in allen vier HTML-Dateien, jeweils in der Sprache der Seite.

## Zwei Sprachen je Restaurant

- **Jede Inhaltsänderung geht in beide Sprachfassungen**: Karte, Preise, Zeiten, Events, Team, Rechtstexte.
  Tohru: `tohru.html` + `tohru-de.html`. Bar Tatar: `schreiberei.html` + `schreiberei-en.html`.
- Der Sprachlink steht als drittes Element in der `.home-footer` aller vier Dateien (`a.lang-link`), immer
  mit dem Namen der anderen Sprache: `English` auf deutschen, `Deutsch` auf englischen Seiten. Kein eigenes CSS,
  er erbt `.home-footer a`. Das JS hängt den offenen Abschnitt an den Link und setzt beim Klick das Cookie `lang`.
- **Sprach-Vorauswahl nur bei Bar Tatar**, in `vercel.json` (die ersten zwei Redirects, 307): `/bar-tatar` geht
  bei jeder nicht-deutschen Browsersprache nach `/bar-tatar/en`. Das Cookie `lang` (gesetzt durch den Sprachlink,
  12 Monate) hat Vorrang. Crawler ohne `Accept-Language` bekommen die Standardfassung. Lokal greifen diese
  Regeln nicht, nur auf Vercel prüfbar.
- **`/tohru` bleibt immer Englisch** (Smail, 2026-12-02): keine Weiterleitung, weder nach Browsersprache noch
  nach Cookie. Deutsch gibt es dort nur über den Link `Deutsch` in der Fußzeile. Nicht wieder einbauen.
- Das Cookie `lang` steht im Datenschutz unter „5. Cookies" (alle vier Dateien). Bei Änderungen dort mitziehen.
- Die zweite Sprachfassung liegt eine Ebene tiefer (`/tohru/de`, `/bar-tatar/en`). Dort alle Pfade mit
  führendem `/` schreiben (`/styles.css`, `/images/…`). Kein `<base>`, das bricht die Hash-Links.
- Texte aus dem JS (Datumszeile, Ticker, Seitentitel) stehen in der Tabelle `TEXT` am Anfang von `script.js`
  und `schreiberei-script.js`, je Sprache ein Block. Die Seite wählt über `<html lang>`.
- `hreflang` (de, en, x-default) steht im `<head>` aller vier Dateien. Neue Seiten auch in `sitemap.xml` eintragen.
- Lokal gibt es keine Rewrites: die zweite Fassung unter `/tohru-de.html` bzw. `/schreiberei-en.html` öffnen.
- Spec: `docs/2026-12-02-language-switch.md` (lokal, `*.md` ist in `.gitignore`).

## Feste Regeln

- **Beide Seiten gleich behandeln.** Struktur, Layout, Abstände, Animationen und JS-Logik sind auf
  Tohru und Bar Tatar identisch. Nur die Grundlagen unterscheiden sich (Farben, Typo, Texte).
  Jede Änderung an Größen/Abständen/Verhalten immer global in beiden CSS- bzw. JS-Dateien.
- **Nach jeder Änderung `git diff` prüfen**, nur gewollte Änderungen, dann committen.
- Vor dem Commit kurz zusammenfassen, was geändert wurde.

## Typografie

- Tohru: Work Sans (300/400/500/600), lokal in `fonts/`
- Bar Tatar: Orpheus Pro (`"orpheuspro"`, primär) + Work Sans (sekundär)

## Playbook: Karte kommt als PDF

**Auslöser:** Smail schickt ein Karten-PDF, mit oder ohne „bitte updaten". Das ist der ganze Auftrag:
alle Schritte ohne Rückfrage durchziehen, am Ende committen und berichten.

1. **Restaurant erkennen.**
   - Bar Tatar: eine Seite, deutsch, Kategorien Creations, Tatar Collection, Specials, Oysters, Sides, Brot.
   - Tohru: Menüfolge mit einem Menüpreis, je ein PDF für Englisch und Deutsch. Kommt nur eines, beide
     Sprachseiten trotzdem inhaltlich mitziehen und das fehlende PDF im Bericht als offen nennen.
2. **PDF lesen**, als Text und als Bild: `pdftotext -layout` und vergrößerte Ausschnitte
   (`pdftoppm -r 230 -png -x … -y … -W … -H …`). Die Bar-Tatar-Karte kommt aus Word über „Print To PDF":
   als Text stehen dann nur die Gerichtnamen drin, Preise und Beschreibungen nur im Bild, und die 1 sieht
   aus wie ein I. Zahlen immer am Ausschnitt ablesen.
3. **Mit dem HTML vergleichen und eine Zieltabelle bauen** (Name, Preis, Beschreibung, je Sprache):
   neue, entfernte und verschobene Gerichte, Preise, Beschreibungen, Reihenfolge, Kategorie-Überschriften.
   - Reihenfolge auf der Seite: linke Spalte des PDFs, dann die rechte.
   - Die Website bekommt die richtige Schreibweise, auch wenn das PDF einen Tippfehler hat (im Bericht nennen).
     Bestehende Schreibweisen, die nicht Teil der Änderung sind, nicht anfassen.
   - Englische Bar-Tatar-Seite: Gerichtnamen und Beschreibungen übersetzen, wie die Seite es schon tut
     („Marinated Olives"). Eigennamen und Zutaten, die als Name stehen, bleiben (Tatar Royal, Piparras, Kama).
4. **HTML anpassen, immer beide Sprachfassungen:**
   - Bar Tatar: `#menu` in `schreiberei.html` und `schreiberei-en.html`.
     Struktur `.menu-item` > `.menu-item-header` (name/price) + `.menu-item-desc`.
   - Tohru: `.menu-course-list` in `tohru.html` (englische Karte) und `tohru-de.html` (deutsche Karte),
     dazu `.menu-price`.
   - Über 120 Zeilen: je Datei ein `impl`-Agent. Er bekommt die fertige Zieltabelle, nie das PDF.
5. **PDF ersetzen und Titel (Browser-Tab) setzen:**
   - `Menu-BarTatar.pdf` → `Speisekarte — Bar Tatar`
   - `Menu-Tohru-EN.pdf` → `Menu Tohru — English`
   - `Menu-Tohru-DE.pdf` → `Menü Tohru — Deutsch`

   ```python
   # python3 -I settitle.py <quelle.pdf> <ziel.pdf> "<Titel>"   (Skript nicht neben das PDF legen)
   import sys, site
   sys.path.append(site.getusersitepackages())   # -I blendet die User-Pakete aus, dort liegt pypdf
   from pypdf import PdfReader, PdfWriter
   src, dst, title = sys.argv[1:4]
   w = PdfWriter(clone_from=PdfReader(src))
   w.add_metadata({'/Title': title})
   with open(dst, 'wb') as fh: w.write(fh)       # neue Datei schreiben, dann ins Repo verschieben
   ```
   Kontrolle: `pdfinfo` zeigt den Titel, und ein `pdftoppm`-Bild von Quelle und Ziel ist identisch (`cmp`).
6. **Mitziehen:**
   - `sitemap.xml`: `lastmod` beider Sprachseiten auf heute.
   - Tohru-Menüpreis: JSON-LD (`hasMenu.offers.price` im `<head>` von `tohru.html`) und `llms.txt`.
   - `<head>`, JSON-LD und `llms.txt` nach Preisen und gestrichenen Gerichten durchsuchen.
   - Geänderte Kategorienamen hier in Schritt 1 nachtragen.
7. **Prüfen:**
   - Gerichtliste beider Dateien (Name, Preis, Beschreibung je Kategorie) gegen die Zieltabelle.
   - Struktur beider Sprachfassungen ist identisch (Menüblock ohne Textinhalt per `diff`).
   - `git diff` zeigt nur den Menüblock, das PDF und die Stellen aus Schritt 6.
   - Beide Seiten im Browser unter `#menu`: `python3 -m http.server`, zweite Fassung unter
     `/schreiberei-en.html` bzw. `/tohru-de.html`.
8. **Committen und shippen, ohne zu fragen** (Smail, 2026-12-04: „eine File kommt rein, du updatest alles und
   commitest"; 2026-12-16: Ship gehört dazu). Gilt nur für Karten-PDFs.
   - Commit auf dem Branch: `feat: Bar Tatar menu <Datum>` bzw. `feat: Tohru menu <Datum>`.
   - Direkt vor dem Push `git fetch` und auf `origin/main` rebasen (andere Sitzungen shippen parallel).
     `git log origin/main..HEAD` zeigt nur die Karten-Commits.
   - `git push origin HEAD:main`. Nach ca. 30 s live prüfen: `curl` (mit `?nc=$RANDOM`) auf beide Sprachseiten
     zeigt die neuen Preise und Gerichte, `pdfinfo` des Live-PDFs den neuen Titel.
   - **Anhalten und fragen statt shippen**, wenn eine Zahl nicht sicher lesbar ist, das Restaurant unklar ist,
     der Rebase Konflikte hat oder `git diff` mehr zeigt als Menüblock, PDF und die Stellen aus Schritt 6.
   - Kurzweg: Stimmen Gerichte und Preise schon mit der Seite überein, nur das PDF tauschen (Schritt 5) und shippen.
9. **Bericht** als kurze Liste, er prüft danach: live seit `<commit>`, umbenannt, Preise alt → neu,
   geänderte Beschreibungen, neu, entfernt, verschoben, nebenbei geändert, offen.

## Events (Tohru)

- `.event-date` mit `data-date="YYYY-MM-DD"`, vergangene werden per JS ausgeblendet.
  Trotzdem gelegentlich alte Termine aus dem HTML löschen. Leere Saison-Labels (`.season-label`) auch.
- Reserve-Buttons: OpenTable-Experience-Links, `target="_blank" rel="noopener noreferrer"`.

## Schließzeiten / Ticker

- Status-Ticker (`#countdown-display`) in `script.js` und `schreiberei-script.js`, Array `closures`
  in `updateCountdown()`. Texte in `closures` (`message`, `reopen`) je Sprache angeben: `{ en: '…', de: '…' }`.
  **Schließzeiten gelten pro Restaurant:** Tohru-Kreativpausen nur in
  `script.js` + Liste unter „Closures" in `tohru.html` und `tohru-de.html` (`#reserve`). Bar Tatar hat dann geöffnet,
  `schreiberei-script.js` nur anpassen, wenn Bar Tatar selbst schließt.
- Öffnungszeiten: Tohru Di–Sa ab 19 Uhr. Bar Tatar Di–Fr 17–01, Sa 13–01, So/Mo zu.
- Sonderzeiten (Feiertage, Jahreswechsel) stehen bei Tohru an vier Stellen: Ticker in `script.js`
  (`closures`, `extraOpenDays`, `lunchDays`), Block „Holiday Hours" in `tohru.html` und `tohru-de.html` (`#reserve`),
  `specialOpeningHoursSpecification` im JSON-LD von `tohru.html` und Abschnitt „Year-end hours" in `llms.txt`.
  Nach Ablauf alle vier wieder entfernen.
- Sonderzeiten bei Bar Tatar ebenfalls an vier Stellen: Ticker in `schreiberei-script.js` (`closures` mit `message`,
  `specialHours` je Datum als `[öffnet, schließt]`), Block „Öffnungszeiten über die Feiertage" / „Holiday Hours" in
  `schreiberei.html` und `schreiberei-en.html` (`#reserve`, direkt unter den Öffnungszeiten),
  `specialOpeningHoursSpecification` im JSON-LD beider Dateien und „Year-end hours" unter Bar Tatar in `llms.txt`.
  Nach Ablauf alle vier wieder entfernen.

## Team-Portraits (Tohru, `#origin`)

- JPG, 800 px breit, Qualität ~82, in `images/portrait-*.jpg`. Name in `alt` und `.portrait-name`.

## Technik-Hinweise

- Newsletter: `api/subscribe.js` (Vercel Function) → Flodesk, Env `FLODESK_API_KEY`.
  Segmente `tohru` / `bartatar`. Formular-Handler inline am Ende der HTML-Dateien.
- Gutschein: gastronovi-Widget, Script muss im Wrapper `<div class="gift-widget">` stehen
  (sonst schiebt dessen `margin:auto` das Widget im Flex-Layout nach unten).
  Das Script steht nicht im HTML: `loadGiftWidget()` (beide JS-Dateien) hängt es erst beim Öffnen von `#gift`
  in den Wrapper, die Adresse steht in `data-widget-src`. So sagt es auch der Datenschutz (Gutscheine).
  Kein `<script>` zurück ins HTML setzen.
- Uhr und Ticker laufen nach Münchner Zeit, nicht nach der Uhr des Geräts: `munichNow()` in beiden JS-Dateien.
  Neue Zeitlogik immer darauf aufbauen, nie auf `new Date()` direkt.
- Die Stunde nach Mitternacht gehört im Ticker zum Vorabend (`lateNight` in `updateCountdown()`, beide JS-Dateien):
  Bar Tatar zeigt bis 1 Uhr „offen", Tohru „Der Abend klingt aus", aber nur, wenn am Vortag wirklich Service war
  (kein Ruhetag, keine Schließzeit, kein Sondertag mit frühem Ende).
- `404.html` im Root zeigt Vercel bei jeder unbekannten Adresse. Sie ist die Startseite ohne SEO-Angaben
  (`noindex`), mit anderer Fußzeile. Alle Pfade dort mit führendem `/`. Ändert sich `index.html`, die 404 mitziehen.
- Hero-Fotos sind WebP (`cwebp -q 80`, höchstens 1000 px hoch). Das erste Bild hat `fetchpriority="high"` und
  ein `preload` im `<head>`, die übrigen `fetchpriority="low"`. Die alten PNG/JPG liegen noch in `images/`.
- Cache (`vercel.json`): `/fonts/` ein Jahr, `/images/` eine Woche. Wer ein Bild ersetzt, gibt ihm einen neuen
  Dateinamen, sonst sehen wiederkehrende Besucher bis zu einer Woche das alte. PDFs und HTML haben keinen Cache.
- Touch-Icons für iOS: `apple-touch-icon.png`, `-tohru.png`, `-bt.png` (180 px, aus den Favicon-SVGs gerendert).
- Preise im Fließtext: Englisch `€450`, Deutsch `450 €` (geschütztes Leerzeichen).
- Abschnitts-Animationen laufen nur mit `.animate-in` (setzt das JS beim Öffnen).
  Einblend-Animationen dürfen `transform` nicht per `forwards` blockieren, wenn Hover `transform` nutzt
  (dann `fadeInUpTranslate` verwenden).
- Bilder vor dem Einbau komprimieren. Keine Icons in voller Auflösung (Michelin-Stern: 128 px).
- Datenschutz nennt OpenTable, Flodesk, gastronovi, Vercel. Bei neuen Drittanbietern dort ergänzen
  (DE + EN) und das Datum „Stand" aktualisieren.
- Bar Tatar hat zwei Eingänge: Burgstraße 5 und Dienerstraße 20. Beide Adressen sind korrekt.
- SEO/GEO: Kanonische Domain ist `https://www.schreiberei-muc.de` (ohne `www` leitet um). Jede Seite hat
  eine unsichtbare H1 mit dem Restaurantnamen (`.visually-hidden` im Home-Bereich), die sichtbaren
  Abschnittstitel bleiben, wie sie sind. `llms.txt` im Root fasst die Fakten beider Restaurants für
  KI-Assistenten zusammen: bei geänderten Öffnungszeiten, Preisen, Kontaktdaten oder Teamwechseln mitpflegen.
  `sitemap.xml`: `lastmod` bei inhaltlichen Änderungen aktualisieren.

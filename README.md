# Recent Calls

Diese Raycast-Extension enthält das Widget „Recent Calls“. Das Widget zeigt die letzten Anrufe aus der Anrufliste von macOS in Root Search. Die Extension ist eine Portierung der LaunchBar-Action „Recent Calls“ von Christian Bender (@ptujec).

## Voraussetzungen

- macOS mit einer Anrufliste (Telefon oder FaceTime)
- Raycast 2.16 oder neuer
- Node.js mit npm
- Festplattenvollzugriff für Raycast

## Installation

1. Öffnen Sie ein Terminal im Ordner `~/raycast/recent-calls`.
2. Führen Sie `npm install` aus.
3. Führen Sie `npm run dev` aus. Raycast importiert die Extension.
4. Starten Sie in Raycast den Befehl „Manage Widgets“.
5. Fügen Sie das Widget „Recent Calls“ hinzu.
6. Beenden Sie `npm run dev` mit `⌃C`. Die Extension bleibt in Raycast installiert.

## Festplattenvollzugriff erteilen

macOS schützt die Anrufliste und das Adressbuch. Ohne Festplattenvollzugriff zeigt das Widget die Meldung „Anrufliste nicht lesbar“.

1. Öffnen Sie Systemeinstellungen → Datenschutz & Sicherheit → Festplattenvollzugriff.
2. Aktivieren Sie den Schalter für Raycast.
3. Starten Sie Raycast neu.

Das Widget hat für Schritt 1 die Aktion „Systemeinstellungen öffnen“.

## Anzeige

Jede Zeile zeigt eine Gruppe von Anrufen. Eine Gruppe enthält aufeinanderfolgende Anrufe mit derselben Nummer und derselben Richtung.

| Element | Inhalt |
|---|---|
| Icon | Telefonhörer mit Zeichen. Pfeil nach rechts oben: ausgehend. Pfeil nach links unten: eingehend. Kreuz: verpasst. Die Farbe zeigt die Art des Anrufs zusätzlich. |
| Titel | Name des Kontakts. Ohne Kontakt: Name aus der Anrufliste oder die Nummer. |
| Untertitel | Label der Nummer aus dem Adressbuch, zum Beispiel „Mobil“, „Privat“ oder „Arbeit“. Bei mehreren Anrufen folgt die Anzahl, zum Beispiel „3×“. |
| Zeit | Heute: Uhrzeit. Gestern: „Gestern“. Dieses Jahr: Tag und Monat. Älter: Datum mit Jahr. |
| Tooltip am Icon | Richtung, FaceTime-Art, Dauer und Nummer. |

Das Widget zeigt höchstens 12 Gruppen. Diese Grenze kommt von Raycast.

## Aktionen

| Aktion | Wirkung |
|---|---|
| Anrufen (`↵` auf einer Zeile) | Öffnet die Anruf-URL (`tel:`, `facetime:` oder `facetime-audio:`). macOS fragt nach einer Bestätigung. |
| Nummer kopieren | Kopiert die Nummer in die Zwischenablage. |
| Telefon öffnen | Öffnet die App „Telefon“. Ohne diese App öffnet die Aktion FaceTime. |
| Aktualisieren | Liest die Anrufliste sofort neu. |

## Einstellungen

Die Einstellungen stehen in „Manage Widgets“ unter „Configure Widget“.

### Refresh Interval

Mögliche Werte sind 10 Sekunden, 30 Sekunden, 1 Minute und 5 Minuten. Der Standard ist 1 Minute.

- Bei sichtbarem Widget liest ein Timer die Anrufliste im gewählten Abstand.
- Bei verborgenem Raycast startet Raycast das Widget höchstens einmal je Minute. Diese Grenze steht im Feld `interval` in `package.json`.

### Icon Style

| Wert | Icon |
|---|---|
| Phone (Standard) | Telefonhörer mit einem Pfeil für die Richtung oder mit einem Kreuz für einen verpassten Anruf |
| Arrow | nur ein Pfeil |

### Farben der Icons

| Einstellung | Art des Anrufs | Standard |
|---|---|---|
| Outgoing Calls | ausgehend | Green |
| Incoming Calls | eingehend und angenommen | Yellow |
| Missed Calls | verpasst | Red |

Mögliche Farben sind Blue, Green, Magenta, Orange, Purple, Red, Yellow und Gray. Raycast passt diese Farben an das helle und das dunkle Design an.

Für eine eigene Farbe gilt dieser Ablauf:

1. Wählen Sie in der Einstellung der Anrufart den Wert „Custom (Hex Value)“.
2. Tragen Sie den Hex-Wert in das Feld „Hex Value“ derselben Anrufart ein, zum Beispiel `#FF9500`.

Das Widget akzeptiert 3 oder 6 Hex-Ziffern, mit oder ohne `#`. Bei einem ungültigen Hex-Wert verwendet das Widget die Standardfarbe der Anrufart.

### Screenshot Mode

Mit der Einstellung „Screenshot Mode“ zeigt das Widget Beispielnamen und Beispielnummern statt Ihrer Kontakte. Label, Anzahl, Richtung und Datum bleiben erhalten. Verwenden Sie diese Einstellung für Screenshots ohne private Daten. Die Beispielnummern liegen im Bereich +1 555 0100 bis +1 555 0199. Dieser Bereich ist für erfundene Nummern reserviert.

## Datenquellen

| Daten | Datei |
|---|---|
| Anrufe | `~/Library/Application Support/CallHistoryDB/CallHistory.storedata` |
| Kontakte | `~/Library/Application Support/AddressBook/Sources/*/AddressBook-v22.abcddb` und `~/Library/Application Support/AddressBook/AddressBook-v22.abcddb` |

Das Widget liest beide Quellen nur. Das Widget sendet keine Daten an einen Server.

## Grenzen

- Apple dokumentiert das Schema beider Datenbanken nicht. Ein Update von macOS kann das Schema ändern.
- Das Widget hat kein Untermenü mit den einzelnen Anrufen einer Gruppe.
- Das Widget bestätigt den Anruf nicht automatisch.

## Entwicklung

| Befehl | Zweck |
|---|---|
| `npm test` | Führt die Tests der Logik aus. |
| `npm run build` | Baut die Extension und prüft die Typen. |
| `npm run lint` | Prüft Manifest, ESLint und Prettier. |

| Datei | Aufgabe |
|---|---|
| `src/widgets/recent-calls.tsx` | Widget: Laden, Cache, Timer, Anzeige, Aktionen |
| `src/lib/data.ts` | Zugriff auf die Datenbanken und auf die Systemsprache |
| `src/lib/queries.ts` | SQL-Abfragen und Umwandlung der Zeilen |
| `src/lib/grouping.ts` | Gruppierung der Anrufe |
| `src/lib/phone.ts` | Normalisierung der Nummern, Zuordnung der Kontakte |
| `src/lib/view-model.ts` | Aufbau der Zeilen für das Widget |
| `src/lib/format.ts` | Datum, Dauer und Labels |
| `src/lib/colors.ts` | Prüfung der Hex-Werte, Auswahl der Farbe |
| `src/lib/icons.ts` | Icon-Datei für einen Anruf |
| `src/lib/anonymize.ts` | Beispieldaten für den Screenshot Mode |
| `src/lib/strings.ts` | Texte in Deutsch und Englisch |

## Lizenz

Die Extension steht unter der MIT-Lizenz. Die Datei `LICENSE` enthält den Lizenztext. Die Vorlage ist die LaunchBar-Action „Recent Calls“ von Christian Bender (MIT-Lizenz, <https://github.com/Ptujec/LaunchBar>).

Die Telefon-Icons stammen von Lucide (ISC-Lizenz, <https://lucide.dev>). Die Datei `LICENSE-lucide.txt` enthält den Lizenztext.

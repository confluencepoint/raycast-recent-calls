# Design: Raycast-Widget „Recent Calls“

Datum: 2026-12-14

## Zweck

Das Widget zeigt die letzten Anrufe in Root Search von Raycast. Der Benutzer ruft einen Eintrag mit `↵` zurück. Die Vorlage ist die LaunchBar-Action „Recent Calls“ (Swift).

## Ziele

- Das Widget zeigt Richtung, Name, Label der Nummer und Zeit jedes Anrufs.
- Das Widget fasst aufeinanderfolgende Anrufe wie die Vorlage zu Gruppen zusammen.
- Der Titel zeigt nur den Namen des Kontakts.
- Der Benutzer stellt den Abstand der Aktualisierung ein.

## Nicht-Ziele

- Kein Untermenü mit den einzelnen Anrufen einer Gruppe. Raycast-Widgets haben keine verschachtelten Einträge.
- Kein automatischer Klick auf die Bestätigung des Anrufs.
- Kein Abgleich des Icons mit der App „Telefon“.

## Randbedingungen

- Ein Widget läuft in der Node-Laufzeit von Raycast. Swift-Code der Vorlage läuft dort nicht.
- Eine Liste zeigt höchstens 12 Einträge.
- Ein Widget kann keinen Toast zeigen. Fehler stehen in der Karte.
- Raycast braucht Festplattenvollzugriff für beide Datenbanken.
- Das Feld `interval` im Manifest ist fest. Der kleinste Wert ist 10 Sekunden.

## Ansätze für die Kontaktnamen

| Ansatz | Vorteil | Nachteil |
|---|---|---|
| SQL auf die AddressBook-Datenbank | kein Xcode, kein weiteres Zugriffsrecht, liefert das Label der Nummer | Schema ist nicht dokumentiert |
| Swift-Helper mit dem Contacts-Framework | offizielles API | braucht Xcode und Kontaktzugriff, für Widgets nicht dokumentiert |
| nur der Name aus der Anrufliste | am einfachsten | viele Einträge zeigen nur die Nummer |

Entscheidung des Benutzers: SQL auf die AddressBook-Datenbank.

## Entscheidungen

| Thema | Entscheidung | Quelle |
|---|---|---|
| Kontaktnamen | AddressBook-Datenbank, Titel zeigt nur den Namen | Benutzer |
| Label der Nummer | steht im Untertitel | Benutzer |
| Aktualisierung | Einstellung mit 10 s, 30 s, 1 min, 5 min. Standard: 1 min. Manifest: `interval` = `1m` | Annahme |
| Anruf | Das Widget öffnet die URL. Der Benutzer bestätigt den Anruf. | Annahme |
| Sprache | Das Widget liest die Systemsprache mit `defaults read -g AppleLanguages`. | Entwurf |
| Zuordnung der Nummern | exakt, danach Suffix-Abgleich ab 7 Ziffern in beide Richtungen | Entwurf, Erweiterung der Vorlage |

## Ablauf der Aktualisierung

1. Das Widget liest den Cache beim Start.
2. Bei einem Cache, der jünger als der gewählte Abstand ist, zeigt das Widget den Cache.
3. Bei einem älteren Cache lädt das Widget die Daten neu. `isLoading` bleibt bis zum Ende `true`.
4. Bei sichtbarer Karte lädt ein Timer die Daten im gewählten Abstand neu.

## Prüfung

- Tests mit vitest für Normalisierung, Zuordnung, Gruppierung, Formate, SQL-Abfragen und den Aufbau der Zeilen.
- `ray build -e dist` und `ray lint`.
- Sichtprüfung in Raycast mit echten Daten.

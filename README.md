# Recent Calls

A Raycast extension with one widget. The widget shows your recent phone and FaceTime calls from the macOS call history in Root Search. Press `↵` on a call to call back.

This extension is a port of the LaunchBar action "Recent Calls" by Christian Bender ([Ptujec/LaunchBar](https://github.com/Ptujec/LaunchBar)).

## Requirements

- macOS with a call history (Phone or FaceTime)
- Raycast 2.16 or later
- Full Disk Access for Raycast

## Setup

macOS protects the call history and the address book. Without Full Disk Access, the widget shows "Call History Not Readable".

1. Open System Settings → Privacy & Security → Full Disk Access.
2. Turn on the switch for Raycast.
3. Restart Raycast.

The widget has the action "Open System Settings" for step 1.

Then run "Manage Widgets" in Raycast and add the widget "Recent Calls".

## What the Widget Shows

Each row is a group of calls. A group contains consecutive calls with the same number and the same direction.

| Element | Content |
|---|---|
| Icon | A phone handset with a mark. Arrow up right: outgoing. Arrow down left: incoming. Cross: missed. The color shows the kind of call too. |
| Title | The name of the contact. Without a contact: the name from the call history, or the number. |
| Subtitle | The label of the number from the address book, such as "Mobile", "Home" or "Work". For several calls, the count follows, such as "3×". |
| Time | Today: the time. Yesterday: "Yesterday". This year: day and month. Older: the date with the year. |
| Icon tooltip | Direction, FaceTime kind, duration and number. |

The widget shows at most 12 groups. This limit comes from Raycast.

## Actions

| Action | Effect |
|---|---|
| Call (`↵` on a row) | Opens the call URL (`tel:`, `facetime:` or `facetime-audio:`). macOS asks for confirmation. |
| Copy Number | Copies the number to the clipboard. |
| Open Phone | Opens the Phone app. Without this app, the action opens FaceTime. |
| Refresh | Reads the call history immediately. |

## Settings

The settings are in "Manage Widgets" under "Configure Widget".

### Refresh Interval

The values are 10 seconds, 30 seconds, 1 minute and 5 minutes. The default is 1 minute.

- While the widget is visible, a timer reads the call history at the selected interval.
- While Raycast is hidden, Raycast starts the widget at most once per minute. This limit is the field `interval` in `package.json`.

### Icon Style

| Value | Icon |
|---|---|
| Phone (default) | A phone handset with an arrow for the direction, or with a cross for a missed call |
| Arrow | An arrow only |

### Icon Colors

| Setting | Kind of call | Default |
|---|---|---|
| Outgoing Calls | outgoing | Green |
| Incoming Calls | incoming and answered | Yellow |
| Missed Calls | missed | Red |

The colors are Blue, Green, Magenta, Orange, Purple, Red, Yellow and Gray. Raycast adapts these colors to the light and the dark appearance.

To use your own color:

1. Select "Custom (Hex Value)" in the setting of the kind of call.
2. Enter the hex value in the field "Hex Value" of the same kind of call, such as `#FF9500`.

The widget accepts 3 or 6 hex digits, with or without `#`. With an invalid hex value, the widget uses the default color of the kind of call.

### Screenshot Mode

With "Screenshot Mode" on, the widget shows sample names and sample numbers instead of your contacts. Label, count, direction and date stay. Use it to take screenshots without private data. The sample numbers are in the range +1 555 0100 to +1 555 0199, which is reserved for fiction.

## Data Sources

| Data | File |
|---|---|
| Calls | `~/Library/Application Support/CallHistoryDB/CallHistory.storedata` |
| Contacts | `~/Library/Application Support/AddressBook/Sources/*/AddressBook-v22.abcddb` and `~/Library/Application Support/AddressBook/AddressBook-v22.abcddb` |

The widget only reads both sources. The widget sends no data to a server.

## Limits

- Apple does not document the schema of either database. A macOS update can change the schema.
- The widget has no submenu with the single calls of a group.
- The widget does not confirm the call automatically.
- The match of national and international numbers assumes the trunk prefix "0".

## Development

```bash
npm install
npm run dev
```

| Command | Purpose |
|---|---|
| `npm test` | Runs the tests of the logic. |
| `npm run build` | Builds the extension and checks the types. |
| `npm run lint` | Checks the manifest, ESLint and Prettier. |

| File | Purpose |
|---|---|
| `src/widgets/recent-calls.tsx` | Widget: loading, cache, timer, display, actions |
| `src/lib/data.ts` | Access to the databases and to the system locale |
| `src/lib/queries.ts` | SQL queries and row conversion |
| `src/lib/grouping.ts` | Grouping of the calls |
| `src/lib/phone.ts` | Number normalization, contact matching |
| `src/lib/view-model.ts` | Rows for the widget |
| `src/lib/format.ts` | Date, duration and labels |
| `src/lib/colors.ts` | Hex value check, color selection |
| `src/lib/icons.ts` | Icon file for a call |
| `src/lib/anonymize.ts` | Sample data for the screenshot mode |
| `src/lib/strings.ts` | Texts |

The branch `german` contains a variant with German and English texts. The Raycast Store accepts US English only, so `main` has English texts only.

## License

MIT. See `LICENSE`. The LaunchBar action "Recent Calls" by Christian Bender is under the MIT license too.

The phone icons are from [Lucide](https://lucide.dev) (ISC license). See `LICENSE-lucide.txt`.

export type Lang = "de" | "en";

export type LanguageSetting = {
  lang: Lang;
  /** BCP 47 tag for date and time formats, such as "de-DE". */
  locale: string;
};

const STRINGS = {
  en: {
    outgoing: "Outgoing",
    incoming: "Incoming",
    missed: "Missed",
    faceTimeAudio: "FaceTime Audio",
    faceTimeVideo: "FaceTime Video",
    yesterday: "Yesterday",
    call: "Call",
    copyNumber: "Copy Number",
    refresh: "Refresh",
    openPhone: "Open Phone",
    openSettings: "Open System Settings",
    noCallsTitle: "No Recent Calls",
    noCallsSubtitle: "The call history is empty.",
    accessTitle: "Call History Not Readable",
    accessSubtitle: "Allow Raycast under Privacy & Security → Full Disk Access. Press Enter to open.",
    missingTitle: "Call History Not Found",
    missingSubtitle: "This Mac has no call history yet.",
    errorTitle: "Could Not Load Calls",
  },
  de: {
    outgoing: "Ausgehend",
    incoming: "Eingehend",
    missed: "Verpasst",
    faceTimeAudio: "FaceTime-Audio",
    faceTimeVideo: "FaceTime-Video",
    yesterday: "Gestern",
    call: "Anrufen",
    copyNumber: "Nummer kopieren",
    refresh: "Aktualisieren",
    openPhone: "Telefon öffnen",
    openSettings: "Systemeinstellungen öffnen",
    noCallsTitle: "Keine Anrufe",
    noCallsSubtitle: "Die Anrufliste ist leer.",
    accessTitle: "Anrufliste nicht lesbar",
    accessSubtitle: "Erlaube Raycast unter Datenschutz & Sicherheit → Festplattenvollzugriff. Öffnen mit Enter.",
    missingTitle: "Anrufliste nicht gefunden",
    missingSubtitle: "Dieser Mac hat noch keine Anrufliste.",
    errorTitle: "Anrufe nicht ladbar",
  },
} as const;

export type Strings = { readonly [Key in keyof (typeof STRINGS)["en"]]: string };

export function strings(lang: Lang): Strings {
  return STRINGS[lang];
}

/** Reads the first entry from the output of `defaults read -g AppleLanguages`. */
export function detectLanguage(appleLanguagesOutput: string): LanguageSetting {
  const first = appleLanguagesOutput.match(/"?([A-Za-z]{2,3}(?:-[A-Za-z0-9]+)*)"?/)?.[1];
  if (!first) return { lang: "en", locale: "en-US" };
  return { lang: first.toLowerCase().startsWith("de") ? "de" : "en", locale: first };
}

/** The texts of the widget. Raycast supports US English only. */
export const STRINGS = {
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
} as const;

export const DEFAULT_LOCALE = "en-US";

/**
 * Reads the first entry from the output of `defaults read -g AppleLanguages`, such as "de-DE".
 * The widget uses it for the formats of dates and times only.
 */
export function detectLocale(appleLanguagesOutput: string): string {
  return appleLanguagesOutput.match(/"?([A-Za-z]{2,3}(?:-[A-Za-z0-9]+)*)"?/)?.[1] ?? DEFAULT_LOCALE;
}

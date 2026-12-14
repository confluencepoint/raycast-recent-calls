const DAY_MS = 24 * 60 * 60 * 1000;

const LABELS: Record<string, string> = {
  Mobile: "Mobile",
  Home: "Home",
  Work: "Work",
  Main: "Main",
  School: "School",
  HomeFAX: "Home Fax",
  WorkFAX: "Work Fax",
  OtherFAX: "Other Fax",
  Pager: "Pager",
  Other: "Other",
};

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${secs}` : `${minutes}:${secs}`;
}

function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** Today: the time. Yesterday: the given label. This year: day and month. Older: a short date. */
export function formatCallDate(date: number, now: number, locale: string, yesterdayLabel: string): string {
  const today = startOfDay(now);
  if (date >= today) {
    return new Intl.DateTimeFormat(locale, { timeStyle: "short" }).format(date);
  }
  // A day can have 23 or 25 hours, so compare with the start of the previous calendar day.
  if (date >= startOfDay(today - DAY_MS / 2)) return yesterdayLabel;
  // Without the year, the date fits into a narrow card.
  if (new Date(date).getFullYear() === new Date(now).getFullYear()) {
    return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit" }).format(date);
  }
  return new Intl.DateTimeFormat(locale, { dateStyle: "short" }).format(date);
}

export function formatDateTime(date: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short" }).format(date);
}

/**
 * Turns a label from the address book into readable text.
 * Built-in labels look like `_$!<Mobile>!$_`. Custom labels are plain text.
 */
export function labelName(raw: string | null | undefined): string | undefined {
  const text = raw?.trim();
  if (!text) return undefined;
  const builtIn = text.match(/^_\$!<(.+)>!\$_$/)?.[1];
  if (!builtIn) return text;
  return LABELS[builtIn] ?? builtIn;
}

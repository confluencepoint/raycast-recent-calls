import { existsSync } from "node:fs";
import {
  Action,
  ActionPanel,
  Cache,
  Color,
  Icon,
  Widget,
  closeMainWindow,
  getPreferenceValues,
  open,
} from "@raycast/api";
import { useCallback, useEffect, useRef, useState } from "react";
import { anonymizeItems } from "../lib/anonymize";
import { resolveColor } from "../lib/colors";
import { iconFile } from "../lib/icons";
import { AccessError, fetchRecentCalls, loadContactIndex, systemLanguage } from "../lib/data";
import { formatCallDate, formatDateTime } from "../lib/format";
import { strings, type LanguageSetting, type Strings } from "../lib/strings";
import { buildItems, type CallItem, type Direction } from "../lib/view-model";

type Snapshot = {
  loadedAt: number;
  items: CallItem[];
  language: LanguageSetting;
};

type Failure = {
  kind: "permission" | "missing" | "unknown";
  message: string;
};

const FULL_DISK_ACCESS_URL = "x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles";
const PHONE_APP = "/System/Applications/Phone.app";
const FACETIME_APP = "/System/Applications/FaceTime.app";
const CACHE_KEY = "snapshot-v1";
const DEFAULT_INTERVAL_SECONDS = 60;
const DEFAULT_LANGUAGE: LanguageSetting = { lang: "en", locale: "en-US" };

const cache = new Cache();

function refreshIntervalMs(): number {
  const seconds = Number(getPreferenceValues<Preferences.Widgets.RecentCalls>().refreshInterval);
  return (Number.isFinite(seconds) && seconds >= 10 ? seconds : DEFAULT_INTERVAL_SECONDS) * 1000;
}

function readSnapshot(): Snapshot | undefined {
  try {
    const raw = cache.get(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Snapshot) : undefined;
  } catch {
    return undefined;
  }
}

/** One second of tolerance, because the timers of Raycast and of this widget do not run in step. */
function isFresh(snapshot: Snapshot | undefined, intervalMs: number): boolean {
  return snapshot !== undefined && Date.now() - snapshot.loadedAt < intervalMs - 1000;
}

function toFailure(error: unknown): Failure {
  if (error instanceof AccessError) return { kind: error.kind, message: error.message };
  return { kind: "unknown", message: error instanceof Error ? error.message : String(error) };
}

function failureText(failure: Failure, text: Strings): { title: string; subtitle: string } {
  if (failure.kind === "permission") return { title: text.accessTitle, subtitle: text.accessSubtitle };
  if (failure.kind === "missing") return { title: text.missingTitle, subtitle: text.missingSubtitle };
  return { title: text.errorTitle, subtitle: failure.message };
}

/** The values of the color settings in `package.json`. */
const COLORS: Record<string, Color> = {
  blue: Color.Blue,
  green: Color.Green,
  magenta: Color.Magenta,
  orange: Color.Orange,
  purple: Color.Purple,
  red: Color.Red,
  yellow: Color.Yellow,
  gray: Color.SecondaryText,
};

/** Every kind of call has its own color. The user selects the colors in the widget settings. */
function directionColors(): Record<Direction, Color.ColorLike> {
  const preferences = getPreferenceValues<Preferences.Widgets.RecentCalls>();
  return {
    outgoing: resolveColor(preferences.outgoingColor, preferences.outgoingHex, COLORS, Color.Green),
    incoming: resolveColor(preferences.incomingColor, preferences.incomingHex, COLORS, Color.Yellow),
    missed: resolveColor(preferences.missedColor, preferences.missedHex, COLORS, Color.Red),
  };
}

/** An arrow on a rectangle. The setting "Colored Part" selects which of the two has the color of the kind of call. */
function directionIcon(
  direction: Direction,
  colors: Record<Direction, Color.ColorLike>,
  coloredPart: string | undefined,
) {
  return {
    source: iconFile(direction, coloredPart),
    tintColor: colors[direction],
  };
}

async function placeCall(url: string) {
  await open(url);
  try {
    await closeMainWindow();
  } catch {
    // The call request is already open. A window that stays open is not a problem.
  }
}

async function openPhoneApp() {
  await open(existsSync(PHONE_APP) ? PHONE_APP : FACETIME_APP);
}

export default function RecentCalls() {
  const intervalMs = refreshIntervalMs();
  const colors = directionColors();
  const { coloredPart } = getPreferenceValues<Preferences.Widgets.RecentCalls>();
  const [snapshot, setSnapshot] = useState<Snapshot | undefined>(readSnapshot);
  const [failure, setFailure] = useState<Failure>();
  // A background run ends with the first render that is not loading. Stale data must not end it.
  const [isLoading, setIsLoading] = useState(() => !isFresh(readSnapshot(), intervalMs));
  const isRunning = useRef(false);

  const load = useCallback(async () => {
    if (isRunning.current) return;
    isRunning.current = true;
    try {
      const [language, calls, contacts] = await Promise.all([systemLanguage(), fetchRecentCalls(), loadContactIndex()]);
      const next: Snapshot = { loadedAt: Date.now(), items: buildItems(calls, contacts, language.lang), language };
      cache.set(CACHE_KEY, JSON.stringify(next));
      setSnapshot(next);
      setFailure(undefined);
    } catch (error) {
      console.error("Recent Calls: cannot load the call history:", error);
      setFailure(toFailure(error));
    } finally {
      isRunning.current = false;
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isFresh(readSnapshot(), intervalMs)) void load();
    const timer = setInterval(() => void load(), intervalMs);
    return () => clearInterval(timer);
  }, [load, intervalMs]);

  const language = snapshot?.language ?? DEFAULT_LANGUAGE;
  const text = strings(language.lang);
  const realItems = failure ? [] : (snapshot?.items ?? []);
  const { screenshotMode } = getPreferenceValues<Preferences.Widgets.RecentCalls>();
  const items = screenshotMode ? anonymizeItems(realItems) : realItems;
  const now = Date.now();

  let emptyState: { title: string; subtitle: string } | undefined;
  if (failure) emptyState = failureText(failure, text);
  else if (!isLoading && items.length === 0) emptyState = { title: text.noCallsTitle, subtitle: text.noCallsSubtitle };

  return (
    <Widget.List
      layout="rows"
      isLoading={isLoading}
      actions={
        <ActionPanel>
          {failure?.kind === "permission" && (
            <Action.Open title={text.openSettings} icon={Icon.Gear} target={FULL_DISK_ACCESS_URL} />
          )}
          <Action title={text.openPhone} icon={Icon.Phone} onAction={openPhoneApp} />
          <Action title={text.refresh} icon={Icon.ArrowClockwise} onAction={load} />
        </ActionPanel>
      }
    >
      {emptyState && <Widget.EmptyState title={emptyState.title} subtitle={emptyState.subtitle} />}
      {items.map((item) => (
        <Widget.List.Item
          key={item.id}
          id={item.id}
          title={item.title}
          subtitle={item.subtitle || undefined}
          icon={{ value: directionIcon(item.direction, colors, coloredPart), tooltip: item.tooltip }}
          accessories={[
            {
              text: formatCallDate(item.date, now, language.locale, text.yesterday),
              tooltip: formatDateTime(item.date, language.locale),
            },
          ]}
          actions={
            <ActionPanel>
              <Action title={text.call} icon={Icon.Phone} onAction={() => placeCall(item.url)} />
              <Action.CopyToClipboard title={text.copyNumber} content={item.number} />
            </ActionPanel>
          }
        />
      ))}
    </Widget.List>
  );
}

import { formatDuration, labelName } from "./format";
import { groupConsecutive, isMissed, type CallGroup, type RecentCall } from "./grouping";
import { dialNumber, findContact, type ContactIndex } from "./phone";
import { strings, type Lang } from "./strings";

export type Direction = "outgoing" | "incoming" | "missed";

/** One row of the widget. Plain data, so the widget can cache it. */
export type CallItem = {
  id: string;
  title: string;
  subtitle: string;
  tooltip: string;
  direction: Direction;
  /** Date of the newest call in the group, in milliseconds since the Unix epoch. */
  date: number;
  number: string;
  url: string;
};

/** A widget list shows at most twelve items. */
export const MAX_ITEMS = 12;

const FACETIME_AUDIO = 8;
const FACETIME_VIDEO = 16;

export function callUrl(number: string, callType: number): string {
  const target = number.replace(/\s+/g, "");
  if (callType === FACETIME_VIDEO) return `facetime:${target}`;
  if (callType === FACETIME_AUDIO) return `facetime-audio:${target}`;
  return `tel://${target}`;
}

function directionOf(call: RecentCall): Direction {
  if (call.isOutgoing) return "outgoing";
  return isMissed(call) ? "missed" : "incoming";
}

function buildItem(group: CallGroup, contacts: ContactIndex, internationalAddresses: string[], lang: Lang): CallItem {
  const text = strings(lang);
  const latest = group.calls[0];
  const oldest = group.calls[group.calls.length - 1];
  const contact = findContact(contacts, latest.address);
  const direction = directionOf(latest);
  const number = dialNumber(latest.address, internationalAddresses);

  const subtitleParts: string[] = [];
  const label = labelName(contact?.label, lang);
  if (label) subtitleParts.push(label);
  if (group.calls.length > 1) subtitleParts.push(`${group.calls.length}×`);

  const tooltipParts: string[] = [text[direction]];
  if (latest.callType === FACETIME_AUDIO) tooltipParts.push(text.faceTimeAudio);
  if (latest.callType === FACETIME_VIDEO) tooltipParts.push(text.faceTimeVideo);
  if (latest.isAnswered && latest.duration > 0) tooltipParts.push(formatDuration(latest.duration));
  tooltipParts.push(number);

  return {
    id: `${latest.address}|${oldest.date}`,
    title: contact?.name || latest.storedName || latest.address,
    subtitle: subtitleParts.join(" · "),
    tooltip: tooltipParts.join(" · "),
    direction,
    date: latest.date,
    number,
    url: callUrl(number, latest.callType),
  };
}

/** `calls` is sorted newest first. */
export function buildItems(calls: RecentCall[], contacts: ContactIndex, lang: Lang, limit = MAX_ITEMS): CallItem[] {
  const internationalAddresses = calls.map((call) => call.address).filter((address) => address.startsWith("+"));
  return groupConsecutive(calls, limit).map((group) => buildItem(group, contacts, internationalAddresses, lang));
}

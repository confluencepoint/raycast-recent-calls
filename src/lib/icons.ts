import type { Direction } from "./view-model";

const PHONE_ICONS: Record<Direction, string> = {
  outgoing: "phone-outgoing.png",
  incoming: "phone-incoming.png",
  missed: "phone-missed.png",
};

/**
 * The file in `assets` for a call. The style `arrow` gives a plain arrow, every other style a phone handset.
 * The handset icons are from Lucide (https://lucide.dev), see `LICENSE-lucide.txt`.
 */
export function iconFile(direction: Direction, style: string | undefined): string {
  if (style === "arrow") return direction === "outgoing" ? "arrow-up-right.png" : "arrow-down-left.png";
  return PHONE_ICONS[direction];
}

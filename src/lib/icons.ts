import type { Direction } from "./view-model";

/**
 * The file in `assets` for a call. Raycast tints the icon with the color of the kind of call.
 * `rectangle`: a solid rectangle with a cut-out arrow, so the rectangle has the color.
 * `arrow`: a solid arrow on a translucent rectangle, so the arrow has the color.
 */
export function iconFile(direction: Direction, coloredPart: string | undefined): string {
  const name = direction === "outgoing" ? "call-outgoing" : "call-incoming";
  return coloredPart === "arrow" ? `${name}-arrow.png` : `${name}.png`;
}

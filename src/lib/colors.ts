/** The value of the color settings that selects the hex value. */
export const CUSTOM_COLOR = "custom";

/** Returns the color as `#RRGGBB`, or undefined when the text is not a hex color with 3 or 6 digits. */
export function parseHexColor(value: string | null | undefined): string | undefined {
  const digits = value?.trim().replace(/^#/, "") ?? "";
  if (/^[0-9a-fA-F]{6}$/.test(digits)) return `#${digits.toUpperCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(digits)) {
    return `#${[...digits].map((digit) => digit + digit).join("")}`.toUpperCase();
  }
  return undefined;
}

/**
 * Selection `custom`: the hex value. Other selections: the named color.
 * An invalid hex value or an unknown selection gives the fallback.
 */
export function resolveColor<Named>(
  selection: string | undefined,
  hex: string | undefined,
  named: Record<string, Named>,
  fallback: Named,
): Named | string {
  if (selection === CUSTOM_COLOR) return parseHexColor(hex) ?? fallback;
  return (selection !== undefined ? named[selection] : undefined) ?? fallback;
}

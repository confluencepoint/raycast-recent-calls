export type ContactEntry = {
  name: string;
  /** Raw label from the address book, such as `_$!<Mobile>!$_` or a custom text. */
  label?: string;
};

/** Normalized phone number or email address -> contact. */
export type ContactIndex = Map<string, ContactEntry>;

export type ContactFields = {
  firstName?: string | null;
  lastName?: string | null;
  organization?: string | null;
  nickname?: string | null;
  /** Bit 0 marks a company contact in the address book. */
  displayFlags?: number | null;
};

const MIN_SUFFIX_DIGITS = 7;

/** Email addresses become lowercase. Phone numbers keep only their ASCII digits. */
export function normalizeAddress(value: string): string {
  if (value.includes("@")) return value.trim().toLowerCase();
  return value.replace(/[^0-9]/g, "");
}

function isEmail(key: string): boolean {
  return key.includes("@");
}

/** The national part of a number that starts with the trunk prefix "0", or undefined for other numbers. */
function nationalPart(key: string): string | undefined {
  if (isEmail(key) || !key.startsWith("0") || key.startsWith("00")) return undefined;
  const national = key.slice(1);
  return national.length >= MIN_SUFFIX_DIGITS ? national : undefined;
}

export function findContact(index: ContactIndex, address: string): ContactEntry | undefined {
  const key = normalizeAddress(address);
  if (!key) return undefined;

  const exact = index.get(key);
  if (exact) return exact;
  if (isEmail(key) || key.startsWith("00")) return undefined;

  // The call has a national number, the address book has the international number.
  const national = key.startsWith("0") ? key.slice(1) : key;
  if (national.length >= MIN_SUFFIX_DIGITS) {
    for (const [entryKey, entry] of index) {
      if (!isEmail(entryKey) && entryKey.length > national.length && entryKey.endsWith(national)) return entry;
    }
  }

  // The call has the international number, the address book has a national number.
  for (const [entryKey, entry] of index) {
    const entryNational = nationalPart(entryKey);
    if (entryNational && key.length > entryNational.length && key.endsWith(entryNational)) return entry;
  }

  return undefined;
}

/** Maps a national number like "040156540" to a known international one like "+38640156540". */
export function dialNumber(address: string, internationalAddresses: string[]): string {
  if (address.includes("@")) return address;
  const digits = normalizeAddress(address);
  if (!digits.startsWith("0") || digits.startsWith("00")) return address;
  const national = digits.slice(1);
  if (!national) return address;
  const match = internationalAddresses.find((candidate) => {
    const candidateDigits = normalizeAddress(candidate);
    return candidateDigits.length > national.length && candidateDigits.endsWith(national);
  });
  return match ?? address;
}

/** The name of a contact only: no nickname or organization in brackets. */
export function contactName(fields: ContactFields): string {
  const organization = fields.organization?.trim() ?? "";
  const isCompany = ((fields.displayFlags ?? 0) & 1) === 1;
  if (isCompany && organization) return organization;

  const name = [fields.firstName, fields.lastName]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");
  return name || organization || (fields.nickname?.trim() ?? "");
}

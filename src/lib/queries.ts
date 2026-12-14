import type { RecentCall } from "./grouping";
import { contactName, normalizeAddress, type ContactIndex } from "./phone";

/** Seconds between 1970-01-01 and 2001-01-01, the reference date of Core Data. */
const CORE_DATA_EPOCH_OFFSET = 978307200;

export type CallRow = {
  address: string | null;
  date: number | null;
  duration: number | null;
  originated: number | null;
  answered: number | null;
  callType: number | null;
  name: string | null;
};

export type ContactRow = {
  value: string | null;
  label: string | null;
  firstName: string | null;
  lastName: string | null;
  organization: string | null;
  nickname: string | null;
  displayFlags: number | null;
};

/** Newest first. ZADDRESS and ZNAME can be BLOB columns, so the query casts them to text. */
export function callsQuery(limit: number): string {
  return `
    SELECT CAST(ZADDRESS AS TEXT) AS address, ZDATE AS date, ZDURATION AS duration,
           ZORIGINATED AS originated, ZANSWERED AS answered, ZCALLTYPE AS callType,
           CAST(ZNAME AS TEXT) AS name
    FROM ZCALLRECORD
    WHERE ZADDRESS IS NOT NULL
    ORDER BY ZDATE DESC
    LIMIT ${Math.max(1, Math.trunc(limit))}`;
}

const CONTACT_FIELDS = `r.ZFIRSTNAME AS firstName, r.ZLASTNAME AS lastName, r.ZORGANIZATION AS organization,
  r.ZNICKNAME AS nickname, r.ZDISPLAYFLAGS AS displayFlags`;

/** Phone numbers and email addresses with their label and the fields for the contact name. */
export const CONTACTS_QUERY = `
  SELECT p.ZFULLNUMBER AS value, p.ZLABEL AS label, ${CONTACT_FIELDS}
  FROM ZABCDPHONENUMBER p JOIN ZABCDRECORD r ON r.Z_PK = p.ZOWNER
  WHERE p.ZFULLNUMBER IS NOT NULL
  UNION ALL
  SELECT e.ZADDRESS AS value, e.ZLABEL AS label, ${CONTACT_FIELDS}
  FROM ZABCDEMAILADDRESS e JOIN ZABCDRECORD r ON r.Z_PK = e.ZOWNER
  WHERE e.ZADDRESS IS NOT NULL`;

export function toRecentCalls(rows: CallRow[]): RecentCall[] {
  return rows
    .filter((row) => row.address)
    .map((row) => ({
      address: row.address ?? "",
      storedName: row.name ?? "",
      date: (Number(row.date ?? 0) + CORE_DATA_EPOCH_OFFSET) * 1000,
      duration: Number(row.duration ?? 0),
      isOutgoing: Number(row.originated ?? 0) !== 0,
      isAnswered: Number(row.answered ?? 0) !== 0,
      callType: Number(row.callType ?? 0),
    }));
}

/** Adds the rows to the index. An entry that is already in the index stays. */
export function addContacts(index: ContactIndex, rows: ContactRow[]): void {
  for (const row of rows) {
    if (!row.value) continue;
    const key = normalizeAddress(row.value);
    const name = contactName(row);
    if (!key || !name || index.has(key)) continue;
    index.set(key, { name, label: row.label ?? undefined });
  }
}

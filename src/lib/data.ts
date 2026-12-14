import { execFile } from "node:child_process";
import { closeSync, openSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { executeSQL } from "@raycast/utils";
import type { RecentCall } from "./grouping";
import type { ContactIndex } from "./phone";
import { CONTACTS_QUERY, addContacts, callsQuery, toRecentCalls, type CallRow, type ContactRow } from "./queries";
import { DEFAULT_LOCALE, detectLocale } from "./strings";

const execFileAsync = promisify(execFile);

const CALL_HISTORY_DB = join(homedir(), "Library/Application Support/CallHistoryDB/CallHistory.storedata");
const ADDRESS_BOOK_DIR = join(homedir(), "Library/Application Support/AddressBook");
const ADDRESS_BOOK_DB = "AddressBook-v22.abcddb";

export type AccessErrorKind = "permission" | "missing";

export class AccessError extends Error {
  constructor(
    readonly kind: AccessErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "AccessError";
  }
}

/** Without Full Disk Access, macOS answers EPERM for the call history. */
function assertReadable(path: string): void {
  try {
    closeSync(openSync(path, "r"));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") throw new AccessError("missing", `File not found: ${path}`);
    if (code === "EPERM" || code === "EACCES") throw new AccessError("permission", `No permission to read: ${path}`);
    throw error;
  }
}

/** Newest first. */
export async function fetchRecentCalls(limit = 500): Promise<RecentCall[]> {
  assertReadable(CALL_HISTORY_DB);
  return toRecentCalls(await executeSQL<CallRow>(CALL_HISTORY_DB, callsQuery(limit)));
}

/** The account databases (iCloud, Exchange …) first, then the local database. */
function addressBookDatabases(): string[] {
  const paths: string[] = [];
  try {
    const sources = join(ADDRESS_BOOK_DIR, "Sources");
    for (const entry of readdirSync(sources, { withFileTypes: true })) {
      if (entry.isDirectory()) paths.push(join(sources, entry.name, ADDRESS_BOOK_DB));
    }
  } catch {
    // No account databases, or no permission. The local database can still work.
  }
  paths.push(join(ADDRESS_BOOK_DIR, ADDRESS_BOOK_DB));
  return paths;
}

/**
 * Reads names and number labels from the address book databases.
 * Problems are not fatal: the widget then shows the numbers without names.
 */
export async function loadContactIndex(): Promise<ContactIndex> {
  const index: ContactIndex = new Map();
  for (const database of addressBookDatabases()) {
    let rows: ContactRow[];
    try {
      assertReadable(database);
      rows = await executeSQL<ContactRow>(database, CONTACTS_QUERY);
    } catch (error) {
      if (!(error instanceof AccessError && error.kind === "missing")) {
        console.error(`Recent Calls: cannot read contacts from ${database}:`, error);
      }
      continue;
    }
    addContacts(index, rows);
  }
  return index;
}

/** The first preferred language of the user, for date and time formats. The Node process of Raycast does not report it. */
export async function systemLocale(): Promise<string> {
  try {
    const { stdout } = await execFileAsync("/usr/bin/defaults", ["read", "-g", "AppleLanguages"]);
    return detectLocale(stdout);
  } catch {
    return DEFAULT_LOCALE;
  }
}

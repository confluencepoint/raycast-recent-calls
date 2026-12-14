import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import type { ContactIndex } from "../src/lib/phone";
import {
  CONTACTS_QUERY,
  addContacts,
  callsQuery,
  toRecentCalls,
  type CallRow,
  type ContactRow,
} from "../src/lib/queries";

function callHistory(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE ZCALLRECORD (Z_PK INTEGER PRIMARY KEY, ZANSWERED INTEGER, ZCALLTYPE INTEGER, ZORIGINATED INTEGER,
    ZDATE TIMESTAMP, ZDURATION FLOAT, ZADDRESS BLOB, ZNAME VARCHAR)`);
  const insert = db.prepare(
    "INSERT INTO ZCALLRECORD (ZANSWERED, ZCALLTYPE, ZORIGINATED, ZDATE, ZDURATION, ZADDRESS, ZNAME) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  insert.run(1, 1, 1, 100, 252.4, Buffer.from("+491701234567"), "Anna");
  insert.run(0, 8, 0, 300, 0, Buffer.from("anna@example.com"), null);
  insert.run(0, 1, 0, 200, 0, null, null);
  return db;
}

function addressBook(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE ZABCDRECORD (Z_PK INTEGER PRIMARY KEY, ZDISPLAYFLAGS INTEGER, ZFIRSTNAME VARCHAR, ZLASTNAME VARCHAR,
      ZORGANIZATION VARCHAR, ZNICKNAME VARCHAR);
    CREATE TABLE ZABCDPHONENUMBER (Z_PK INTEGER PRIMARY KEY, ZOWNER INTEGER, ZFULLNUMBER VARCHAR, ZLABEL VARCHAR);
    CREATE TABLE ZABCDEMAILADDRESS (Z_PK INTEGER PRIMARY KEY, ZOWNER INTEGER, ZADDRESS VARCHAR, ZLABEL VARCHAR);
    INSERT INTO ZABCDRECORD VALUES (1, 0, 'Anna', 'Muster', NULL, 'Anni'), (2, 1, NULL, NULL, 'Praxis Kern', NULL);
    INSERT INTO ZABCDPHONENUMBER VALUES (1, 1, '+49 170 1234567', '_$!<Mobile>!$_'), (2, 2, '030 123456', '_$!<Work>!$_'),
      (3, 2, '+49 170 1234567', '_$!<Other>!$_');
    INSERT INTO ZABCDEMAILADDRESS VALUES (1, 1, 'Anna@Example.com', '_$!<Home>!$_');`);
  return db;
}

describe("callsQuery", () => {
  it("returns calls newest first, without rows that have no address, and reads BLOB addresses as text", () => {
    const rows = callHistory().prepare(callsQuery(500)).all() as unknown as CallRow[];
    const calls = toRecentCalls(rows);
    expect(calls.map((call) => call.address)).toEqual(["anna@example.com", "+491701234567"]);
    expect(calls[1]).toEqual({
      address: "+491701234567",
      storedName: "Anna",
      date: (100 + 978307200) * 1000,
      duration: 252.4,
      isOutgoing: true,
      isAnswered: true,
      callType: 1,
    });
    expect(calls[0].storedName).toBe("");
  });

  it("applies the limit", () => {
    expect(callHistory().prepare(callsQuery(1)).all()).toHaveLength(1);
  });
});

describe("CONTACTS_QUERY", () => {
  it("builds an index of numbers and email addresses with name and label", () => {
    const rows = addressBook().prepare(CONTACTS_QUERY).all() as unknown as ContactRow[];
    const index: ContactIndex = new Map();
    addContacts(index, rows);
    expect(index.get("491701234567")).toEqual({ name: "Anna Muster", label: "_$!<Mobile>!$_" });
    expect(index.get("030123456")).toEqual({ name: "Praxis Kern", label: "_$!<Work>!$_" });
    expect(index.get("anna@example.com")).toEqual({ name: "Anna Muster", label: "_$!<Home>!$_" });
  });

  it("keeps an entry that is already in the index", () => {
    const index: ContactIndex = new Map([["491701234567", { name: "Erster Eintrag" }]]);
    addContacts(index, addressBook().prepare(CONTACTS_QUERY).all() as unknown as ContactRow[]);
    expect(index.get("491701234567")?.name).toBe("Erster Eintrag");
  });
});

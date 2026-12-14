import { describe, expect, it } from "vitest";
import { contactName, dialNumber, findContact, normalizeAddress, type ContactIndex } from "../src/lib/phone";

function indexOf(entries: Record<string, string>): ContactIndex {
  return new Map(Object.entries(entries).map(([key, name]) => [key, { name }]));
}

describe("normalizeAddress", () => {
  it("keeps only ASCII digits of a phone number", () => {
    expect(normalizeAddress("+49 (170) 123-45 67")).toBe("491701234567");
  });

  it("lowercases an email address", () => {
    expect(normalizeAddress("Anna@Example.COM")).toBe("anna@example.com");
  });
});

describe("findContact", () => {
  const index = indexOf({
    "38640156540": "Ana",
    "01701234567": "Bernd",
    "anna@example.com": "Anna",
  });

  it("finds an exact match", () => {
    expect(findContact(index, "+386 40 156 540")?.name).toBe("Ana");
  });

  it("finds an email address without regard to case", () => {
    expect(findContact(index, "ANNA@example.com")?.name).toBe("Anna");
  });

  it("matches a national call number with a stored international number", () => {
    expect(findContact(index, "040156540")?.name).toBe("Ana");
  });

  it("matches an international call number with a stored national number", () => {
    expect(findContact(index, "+491701234567")?.name).toBe("Bernd");
  });

  it("does not match short numbers by suffix", () => {
    expect(findContact(index, "56540")).toBeUndefined();
  });

  it("does not match numbers with the prefix 00 by suffix", () => {
    expect(findContact(index, "0040156540")).toBeUndefined();
  });

  it("returns nothing for an unknown number and for an empty address", () => {
    expect(findContact(index, "+1 555 000 1111")).toBeUndefined();
    expect(findContact(index, "")).toBeUndefined();
  });
});

describe("dialNumber", () => {
  it("replaces a national number with a known international number", () => {
    expect(dialNumber("040156540", ["+38640156540"])).toBe("+38640156540");
  });

  it("keeps the address when no international number matches", () => {
    expect(dialNumber("040156540", ["+4917012345"])).toBe("040156540");
  });

  it("keeps international numbers and email addresses", () => {
    expect(dialNumber("+38640156540", ["+38640156540"])).toBe("+38640156540");
    expect(dialNumber("anna@example.com", ["+38640156540"])).toBe("anna@example.com");
  });
});

describe("contactName", () => {
  it("joins first name and last name", () => {
    expect(contactName({ firstName: "Anna", lastName: "Muster" })).toBe("Anna Muster");
  });

  it("uses the organization for a company contact", () => {
    expect(contactName({ firstName: "Anna", lastName: "Muster", organization: "Praxis Kern", displayFlags: 1 })).toBe(
      "Praxis Kern",
    );
  });

  it("falls back to organization, then nickname", () => {
    expect(contactName({ organization: "Praxis Kern" })).toBe("Praxis Kern");
    expect(contactName({ nickname: "Mutti" })).toBe("Mutti");
    expect(contactName({})).toBe("");
  });
});

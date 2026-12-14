import { describe, expect, it } from "vitest";
import { anonymizeItems } from "../src/lib/anonymize";
import type { CallItem } from "../src/lib/view-model";

function item(overrides: Partial<CallItem> = {}): CallItem {
  return {
    id: "+491701234567|1",
    title: "Real Person",
    subtitle: "Mobile · 3×",
    tooltip: "Outgoing · 4:12 · +491701234567",
    direction: "outgoing",
    date: 1,
    number: "+491701234567",
    url: "tel://+491701234567",
    ...overrides,
  };
}

describe("anonymizeItems", () => {
  const items = [
    item(),
    item({ id: "+4930111111|2", title: "Other Person", number: "+4930111111", url: "facetime-audio:+4930111111" }),
    item({ id: "+491701234567|3", direction: "missed", tooltip: "Missed · +491701234567" }),
    item({
      id: "anna@example.com|4",
      title: "anna@example.com",
      number: "anna@example.com",
      url: "facetime:anna@example.com",
    }),
  ];
  const result = anonymizeItems(items);

  it("removes every real name, number and email address", () => {
    const text = JSON.stringify(result);
    for (const secret of ["Real Person", "Other Person", "491701234567", "4930111111", "anna@example.com"]) {
      expect(text).not.toContain(secret);
    }
  });

  it("gives the same person the same sample name and number", () => {
    expect(result[0].title).toBe(result[2].title);
    expect(result[0].number).toBe(result[2].number);
    expect(result[0].title).not.toBe(result[1].title);
    expect(result[0].number).not.toBe(result[1].number);
  });

  it("uses numbers from the range that is reserved for fiction", () => {
    for (const entry of result) expect(entry.number).toMatch(/^\+1 555 01\d\d$/);
  });

  it("keeps label, count, direction, date and the URL scheme", () => {
    expect(result[0].subtitle).toBe("Mobile · 3×");
    expect(result[2].direction).toBe("missed");
    expect(result[0].date).toBe(1);
    expect(result[1].url).toMatch(/^facetime-audio:\+155501\d\d$/);
    expect(result[0].url).toMatch(/^tel:\/\/\+155501\d\d$/);
    expect(result[0].tooltip).toBe(`Outgoing · 4:12 · ${result[0].number}`);
  });

  it("gives every item a unique id and does not change the input", () => {
    expect(new Set(result.map((entry) => entry.id)).size).toBe(result.length);
    expect(items[0].title).toBe("Real Person");
  });

  it("handles more people than sample names and an empty list", () => {
    const many = Array.from({ length: 30 }, (_, i) =>
      item({ id: `id-${i}`, title: `Person ${i}`, number: `+49170${i}` }),
    );
    const names = anonymizeItems(many).map((entry) => entry.title);
    expect(names.every((name) => !name.startsWith("Person"))).toBe(true);
    expect(anonymizeItems([])).toEqual([]);
  });
});

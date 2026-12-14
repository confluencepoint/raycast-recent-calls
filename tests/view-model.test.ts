import { describe, expect, it } from "vitest";
import type { RecentCall } from "../src/lib/grouping";
import type { ContactIndex } from "../src/lib/phone";
import { buildItems, callUrl } from "../src/lib/view-model";

const base = new Date(2026, 11, 14, 12, 0, 0).getTime();
const MINUTE = 60 * 1000;

function call(overrides: Partial<RecentCall> = {}): RecentCall {
  return {
    address: "+491701234567",
    storedName: "",
    date: base,
    duration: 0,
    isOutgoing: false,
    isAnswered: false,
    callType: 1,
    ...overrides,
  };
}

const contacts: ContactIndex = new Map([["491701234567", { name: "Anna Muster", label: "_$!<Mobile>!$_" }]]);

describe("buildItems", () => {
  it("shows only the contact name as title and the number label as subtitle", () => {
    const [item] = buildItems([call()], contacts, "de");
    expect(item.title).toBe("Anna Muster");
    expect(item.subtitle).toBe("Mobil");
    expect(item.direction).toBe("missed");
  });

  it("adds the number of calls in a group to the subtitle", () => {
    const [item] = buildItems(
      [call(), call({ date: base - MINUTE }), call({ date: base - 2 * MINUTE })],
      contacts,
      "de",
    );
    expect(item.subtitle).toBe("Mobil · 3×");
    expect(item.date).toBe(base);
  });

  it("falls back to the stored name, then to the address", () => {
    const items = buildItems(
      [
        call({ address: "+4930111111", storedName: "Praxis Kern" }),
        call({ address: "+4930222222", date: base - MINUTE }),
      ],
      new Map(),
      "de",
    );
    expect(items.map((item) => item.title)).toEqual(["Praxis Kern", "+4930222222"]);
    expect(items[0].subtitle).toBe("");
  });

  it("describes direction, service and duration in the tooltip", () => {
    const [item] = buildItems(
      [call({ isOutgoing: true, isAnswered: true, duration: 252, callType: 8 })],
      contacts,
      "de",
    );
    expect(item.direction).toBe("outgoing");
    expect(item.tooltip).toBe("Ausgehend · FaceTime-Audio · 4:12 · +491701234567");
  });

  it("builds a call URL with the international number of a national address", () => {
    const items = buildItems(
      [call({ address: "040156540" }), call({ address: "+38640156540", date: base - MINUTE, isOutgoing: true })],
      new Map(),
      "de",
    );
    expect(items[0].url).toBe("tel://+38640156540");
  });

  it("gives every item a unique id and returns at most twelve items", () => {
    const calls = Array.from({ length: 30 }, (_, i) =>
      call({ address: `+49170${1000000 + i}`, date: base - i * MINUTE }),
    );
    const items = buildItems(calls, new Map(), "de");
    expect(items).toHaveLength(12);
    expect(new Set(items.map((item) => item.id)).size).toBe(12);
  });
});

describe("callUrl", () => {
  it("uses the scheme of the call type and removes whitespace", () => {
    expect(callUrl("+49 170 1234567", 1)).toBe("tel://+491701234567");
    expect(callUrl("+491701234567", 8)).toBe("facetime-audio:+491701234567");
    expect(callUrl("anna@example.com", 16)).toBe("facetime:anna@example.com");
  });
});

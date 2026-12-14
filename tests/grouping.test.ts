import { describe, expect, it } from "vitest";
import { groupConsecutive, isMissed, type RecentCall } from "../src/lib/grouping";

const MINUTE = 60 * 1000;
const base = new Date(2026, 11, 14, 12, 0, 0).getTime();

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

describe("isMissed", () => {
  it("is true only for incoming calls without an answer", () => {
    expect(isMissed(call())).toBe(true);
    expect(isMissed(call({ isAnswered: true }))).toBe(false);
    expect(isMissed(call({ isOutgoing: true }))).toBe(false);
  });
});

describe("groupConsecutive", () => {
  it("groups consecutive calls with the same number and direction on one day", () => {
    const groups = groupConsecutive([
      call({ date: base }),
      call({ date: base - 5 * MINUTE }),
      call({ date: base - 200 * MINUTE }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].calls).toHaveLength(3);
  });

  it("starts a new group when the number changes", () => {
    const groups = groupConsecutive([
      call(),
      call({ address: "+4930123456", date: base - MINUTE }),
      call({ date: base - 2 * MINUTE }),
    ]);
    expect(groups.map((group) => group.calls.length)).toEqual([1, 1, 1]);
  });

  it("starts a new group when the direction or the missed state changes", () => {
    const groups = groupConsecutive([
      call(),
      call({ isOutgoing: true, date: base - MINUTE }),
      call({ isAnswered: true, date: base - 2 * MINUTE }),
    ]);
    expect(groups).toHaveLength(3);
  });

  it("keeps calls around midnight together when they are less than 90 minutes apart", () => {
    const afterMidnight = new Date(2026, 11, 14, 0, 20, 0).getTime();
    const beforeMidnight = new Date(2026, 11, 13, 23, 40, 0).getTime();
    expect(groupConsecutive([call({ date: afterMidnight }), call({ date: beforeMidnight })])).toHaveLength(1);
  });

  it("splits calls on different days that are 90 minutes or more apart", () => {
    const today = new Date(2026, 11, 14, 1, 0, 0).getTime();
    const yesterday = new Date(2026, 11, 13, 22, 0, 0).getTime();
    expect(groupConsecutive([call({ date: today }), call({ date: yesterday })])).toHaveLength(2);
  });

  it("returns at most `limit` groups and handles an empty list", () => {
    const calls = Array.from({ length: 30 }, (_, i) =>
      call({ address: `+49170${1000000 + i}`, date: base - i * MINUTE }),
    );
    expect(groupConsecutive(calls, 12)).toHaveLength(12);
    expect(groupConsecutive([])).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { iconFile } from "../src/lib/icons";

describe("iconFile", () => {
  it("returns the colored rectangle with a cut-out arrow for `rectangle`", () => {
    expect(iconFile("outgoing", "rectangle")).toBe("call-outgoing.png");
    expect(iconFile("incoming", "rectangle")).toBe("call-incoming.png");
    expect(iconFile("missed", "rectangle")).toBe("call-incoming.png");
  });

  it("returns the colored arrow on a soft rectangle for `arrow`", () => {
    expect(iconFile("outgoing", "arrow")).toBe("call-outgoing-arrow.png");
    expect(iconFile("incoming", "arrow")).toBe("call-incoming-arrow.png");
    expect(iconFile("missed", "arrow")).toBe("call-incoming-arrow.png");
  });

  it("uses the colored rectangle for an unknown or missing value", () => {
    expect(iconFile("outgoing", undefined)).toBe("call-outgoing.png");
    expect(iconFile("incoming", "other")).toBe("call-incoming.png");
  });
});

import { describe, expect, it } from "vitest";
import { iconFile } from "../src/lib/icons";

describe("iconFile", () => {
  it("returns a handset for the style `phone`, with its own icon for every kind of call", () => {
    expect(iconFile("outgoing", "phone")).toBe("phone-outgoing.png");
    expect(iconFile("incoming", "phone")).toBe("phone-incoming.png");
    expect(iconFile("missed", "phone")).toBe("phone-missed.png");
  });

  it("returns an arrow for the style `arrow`", () => {
    expect(iconFile("outgoing", "arrow")).toBe("arrow-up-right.png");
    expect(iconFile("incoming", "arrow")).toBe("arrow-down-left.png");
    expect(iconFile("missed", "arrow")).toBe("arrow-down-left.png");
  });

  it("uses the handset for an unknown or missing style", () => {
    expect(iconFile("outgoing", undefined)).toBe("phone-outgoing.png");
    expect(iconFile("incoming", "other")).toBe("phone-incoming.png");
  });
});

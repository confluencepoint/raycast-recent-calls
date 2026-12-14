import { describe, expect, it } from "vitest";
import { parseHexColor, resolveColor } from "../src/lib/colors";

const NAMED = { green: "named-green", red: "named-red" };

describe("parseHexColor", () => {
  it("accepts six digits with or without the number sign", () => {
    expect(parseHexColor("#ff9500")).toBe("#FF9500");
    expect(parseHexColor("FF9500")).toBe("#FF9500");
    expect(parseHexColor("  #Ff9500 ")).toBe("#FF9500");
  });

  it("expands three digits", () => {
    expect(parseHexColor("#f90")).toBe("#FF9900");
  });

  it("rejects everything else", () => {
    expect(parseHexColor("")).toBeUndefined();
    expect(parseHexColor(undefined)).toBeUndefined();
    expect(parseHexColor("#ff95")).toBeUndefined();
    expect(parseHexColor("#ff95000")).toBeUndefined();
    expect(parseHexColor("orange")).toBeUndefined();
    expect(parseHexColor("#gg9500")).toBeUndefined();
  });
});

describe("resolveColor", () => {
  it("returns the named color of the selection", () => {
    expect(resolveColor("red", "#FF9500", NAMED, "named-green")).toBe("named-red");
  });

  it("returns the hex value when the selection is `custom`", () => {
    expect(resolveColor("custom", "ff9500", NAMED, "named-green")).toBe("#FF9500");
  });

  it("returns the fallback for `custom` without a valid hex value", () => {
    expect(resolveColor("custom", "", NAMED, "named-green")).toBe("named-green");
    expect(resolveColor("custom", "nope", NAMED, "named-green")).toBe("named-green");
  });

  it("returns the fallback for an unknown or missing selection", () => {
    expect(resolveColor("pink", "#FF9500", NAMED, "named-green")).toBe("named-green");
    expect(resolveColor(undefined, undefined, NAMED, "named-green")).toBe("named-green");
  });
});

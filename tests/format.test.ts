import { describe, expect, it } from "vitest";
import { formatCallDate, formatDuration, labelName } from "../src/lib/format";
import { detectLocale } from "../src/lib/strings";

describe("formatDuration", () => {
  it("formats minutes and seconds", () => {
    expect(formatDuration(48)).toBe("0:48");
    expect(formatDuration(252.4)).toBe("4:12");
  });

  it("adds hours when the call is one hour or longer", () => {
    expect(formatDuration(3725)).toBe("1:02:05");
  });
});

describe("formatCallDate", () => {
  const now = new Date(2026, 11, 14, 15, 0, 0).getTime();

  it("shows the time for a call today", () => {
    const date = new Date(2026, 11, 14, 14, 5, 0).getTime();
    expect(formatCallDate(date, now, "de-DE", "Gestern")).toBe("14:05");
  });

  it("shows the label for a call yesterday", () => {
    const date = new Date(2026, 11, 13, 23, 59, 0).getTime();
    expect(formatCallDate(date, now, "de-DE", "Gestern")).toBe("Gestern");
  });

  it("shows day and month for an older call in the same year", () => {
    const date = new Date(2026, 11, 1, 9, 0, 0).getTime();
    expect(formatCallDate(date, now, "de-DE", "Gestern")).toBe("01.12.");
    expect(formatCallDate(date, now, "en-US", "Yesterday")).toBe("12/01");
  });

  it("shows a short date with the year for a call in an earlier year", () => {
    const date = new Date(2025, 11, 30, 9, 0, 0).getTime();
    expect(formatCallDate(date, now, "de-DE", "Gestern")).toBe("30.12.25");
  });
});

describe("labelName", () => {
  it("names the built-in labels", () => {
    expect(labelName("_$!<Mobile>!$_")).toBe("Mobile");
    expect(labelName("_$!<Home>!$_")).toBe("Home");
    expect(labelName("_$!<HomeFAX>!$_")).toBe("Home Fax");
    expect(labelName("iPhone")).toBe("iPhone");
  });

  it("keeps a custom label and strips an unknown built-in label", () => {
    expect(labelName("Festnetz Büro")).toBe("Festnetz Büro");
    expect(labelName("_$!<Radio>!$_")).toBe("Radio");
  });

  it("returns nothing for an empty label", () => {
    expect(labelName(null)).toBeUndefined();
    expect(labelName("")).toBeUndefined();
  });
});

describe("detectLocale", () => {
  it("reads the first language from the output of `defaults read -g AppleLanguages`", () => {
    expect(detectLocale('(\n    "de-DE",\n    "en-DE"\n)\n')).toBe("de-DE");
    expect(detectLocale('(\n    "en-GB"\n)\n')).toBe("en-GB");
  });

  it("falls back to US English for unreadable output", () => {
    expect(detectLocale("")).toBe("en-US");
  });
});

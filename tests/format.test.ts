import { describe, expect, it } from "vitest";
import { formatCallDate, formatDuration, labelName } from "../src/lib/format";
import { detectLanguage } from "../src/lib/strings";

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
  it("translates the built-in labels", () => {
    expect(labelName("_$!<Mobile>!$_", "de")).toBe("Mobil");
    expect(labelName("_$!<Home>!$_", "de")).toBe("Privat");
    expect(labelName("_$!<Work>!$_", "de")).toBe("Arbeit");
    expect(labelName("_$!<Work>!$_", "en")).toBe("Work");
    expect(labelName("iPhone", "de")).toBe("iPhone");
  });

  it("keeps a custom label and strips an unknown built-in label", () => {
    expect(labelName("Festnetz Büro", "de")).toBe("Festnetz Büro");
    expect(labelName("_$!<Radio>!$_", "de")).toBe("Radio");
  });

  it("returns nothing for an empty label", () => {
    expect(labelName(null, "de")).toBeUndefined();
    expect(labelName("", "de")).toBeUndefined();
  });
});

describe("detectLanguage", () => {
  it("reads the first language from the output of `defaults read -g AppleLanguages`", () => {
    expect(detectLanguage('(\n    "de-DE",\n    "en-DE"\n)\n')).toEqual({ lang: "de", locale: "de-DE" });
    expect(detectLanguage('(\n    "en-GB"\n)\n')).toEqual({ lang: "en", locale: "en-GB" });
  });

  it("falls back to English for other languages and for unreadable output", () => {
    expect(detectLanguage('(\n    "fr-FR"\n)\n')).toEqual({ lang: "en", locale: "fr-FR" });
    expect(detectLanguage("")).toEqual({ lang: "en", locale: "en-US" });
  });
});

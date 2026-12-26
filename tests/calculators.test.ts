import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateAttendance,
  calculateCountdownDays,
  calculateGpa,
  calculatePercentage,
  calculateWordStats,
  formatDecimal,
  parseFiniteNumber,
} from "../src/calculators.ts";

describe("parseFiniteNumber & formatDecimal", () => {
  it("parses valid numbers and rejects empty, NaN, and infinite inputs", () => {
    assert.equal(parseFiniteNumber("42"), 42);
    assert.equal(parseFiniteNumber("  8.45 "), 8.45);
    assert.equal(parseFiniteNumber(""), null);
    assert.equal(parseFiniteNumber("   "), null);
    assert.equal(parseFiniteNumber("NaN"), null);
    assert.equal(parseFiniteNumber("Infinity"), null);
    assert.equal(parseFiniteNumber("-Infinity"), null);
    assert.equal(parseFiniteNumber("1e309"), null);
    assert.equal(parseFiniteNumber("abc"), null);
  });

  it("removes floating-point artifacts and normalizes -0", () => {
    assert.equal(formatDecimal(100 - 85.4), "14.6");
    assert.equal(formatDecimal(0.1 + 0.2), "0.3");
    assert.equal(formatDecimal(-0), "0");
    assert.equal(formatDecimal(80), "80");
  });
});

describe("calculateAttendance", () => {
  it("computes on-track attendance when already above or equal to target", () => {
    const res = calculateAttendance("36", "45", "75");
    assert.equal(res.valid, true);
    assert.equal(res.percentage, 80);
    assert.equal(res.needed, 0);
    assert.equal(res.onTrack, true);
    assert.equal(res.unreachable, false);

    const exact = calculateAttendance("3", "4", "75");
    assert.equal(exact.valid, true);
    assert.equal(exact.percentage, 75);
    assert.equal(exact.needed, 0);
    assert.equal(exact.onTrack, true);
  });

  it("computes exact consecutive classes needed when below target", () => {
    const res = calculateAttendance("20", "40", "75");
    assert.equal(res.valid, true);
    assert.equal(res.percentage, 50);
    assert.equal(res.needed, 40);
    assert.equal(res.onTrack, false);
    assert.equal(res.unreachable, false);

    const single = calculateAttendance("2", "3", "75");
    assert.equal(single.valid, true);
    assert.equal(single.needed, 1);
  });

  it("supports a 100% attendance target accurately", () => {
    const perfect = calculateAttendance("30", "30", "100");
    assert.equal(perfect.valid, true);
    assert.equal(perfect.percentage, 100);
    assert.equal(perfect.needed, 0);
    assert.equal(perfect.onTrack, true);
    assert.equal(perfect.unreachable, false);

    const missed = calculateAttendance("29", "30", "100");
    assert.equal(missed.valid, true);
    assert.equal(missed.needed, null);
    assert.equal(missed.onTrack, false);
    assert.equal(missed.unreachable, true);
  });

  it("returns clear validation messages for invalid inputs", () => {
    const exceeded = calculateAttendance("50", "45", "75");
    assert.equal(exceeded.valid, false);
    assert.match(exceeded.error, /exceed/i);

    const negative = calculateAttendance("-1", "10", "75");
    assert.equal(negative.valid, false);
    assert.match(negative.error, /negative/i);

    const zeroTotal = calculateAttendance("0", "0", "75");
    assert.equal(zeroTotal.valid, false);
    assert.match(zeroTotal.error, /greater than zero/i);

    const badTarget = calculateAttendance("8", "10", "105");
    assert.equal(badTarget.valid, false);
    assert.match(badTarget.error, /1 and 100/i);

    const zeroTarget = calculateAttendance("8", "10", "0");
    assert.equal(zeroTarget.valid, false);

    const fractional = calculateAttendance("8.5", "10", "75");
    assert.equal(fractional.valid, false);
    assert.match(fractional.error, /whole numbers/i);

    const nonFinite = calculateAttendance("1e309", "10", "75");
    assert.equal(nonFinite.valid, false);
  });
});

describe("calculateGpa", () => {
  it("calculates CGPA with decimal SGPA values weighted by credits", () => {
    const res = calculateGpa(
      [
        { id: "s1", name: "Semester 1", grade: "8.45", credits: "20" },
        { id: "s2", name: "Semester 2", grade: "8.80", credits: "22" },
        { id: "s3", name: "Semester 3", grade: "9.25", credits: "20" },
      ],
      true
    );
    assert.equal(res.valid, true);
    assert.equal(res.totalCredits, 62);
    assert.equal(res.gpa.toFixed(4), "8.8323");
  });

  it("calculates SGPA weighted by credits", () => {
    const res = calculateGpa(
      [
        { id: "1", name: "Subject 1", grade: "9", credits: "4" },
        { id: "2", name: "Subject 2", grade: "8", credits: "3" },
        { id: "3", name: "Subject 3", grade: "9", credits: "3" },
      ],
      false
    );
    assert.equal(res.valid, true);
    assert.equal(res.totalCredits, 10);
    assert.equal(res.gpa, 8.7);
  });

  it("handles decimal credits without floating-point noise", () => {
    const res = calculateGpa(
      [
        { id: "1", name: "Lab 1", grade: "9", credits: "0.1" },
        { id: "2", name: "Lab 2", grade: "9", credits: "0.2" },
      ],
      false
    );
    assert.equal(res.valid, true);
    assert.equal(res.totalCredits, 0.3);
    assert.equal(Number(res.gpa.toFixed(6)), 9);
  });

  it("rejects empty, blank, negative, out-of-range, NaN, and infinite values", () => {
    assert.equal(calculateGpa([], true).valid, false);
    assert.equal(
      calculateGpa([{ id: "1", name: "   ", grade: "8", credits: "3" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "", credits: "3" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "-1", credits: "3" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "10.5", credits: "3" }], true).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "NaN", credits: "3" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "Infinity", credits: "3" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "8", credits: "0" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "8", credits: "-2" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "8", credits: "1e309" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa([{ id: "1", name: "Math", grade: "8", credits: "" }], false).valid,
      false
    );
    assert.equal(
      calculateGpa(
        [
          { id: "1", name: "Sem 1", grade: "8", credits: "1e308" },
          { id: "2", name: "Sem 2", grade: "8", credits: "1e308" },
        ],
        true
      ).valid,
      false
    );
  });
});

describe("calculatePercentage", () => {
  it("calculates percentage and remaining marks cleanly for integer and decimal marks", () => {
    const intRes = calculatePercentage("420", "500");
    assert.equal(intRes.valid, true);
    assert.equal(intRes.percentageFormatted, "84.00%");
    assert.equal(intRes.remainingFormatted, "80");

    const decRes = calculatePercentage("85.4", "100");
    assert.equal(decRes.valid, true);
    assert.equal(decRes.percentageFormatted, "85.40%");
    assert.equal(decRes.remainingFormatted, "14.6");

    const decRes2 = calculatePercentage("85.125", "99.5");
    assert.equal(decRes2.valid, true);
    assert.equal(decRes2.remainingFormatted, "14.375");

    const full = calculatePercentage("100", "100");
    assert.equal(full.valid, true);
    assert.equal(full.percentageFormatted, "100.00%");
    assert.equal(full.remainingFormatted, "0");

    const zero = calculatePercentage("0", "100");
    assert.equal(zero.valid, true);
    assert.equal(zero.percentageFormatted, "0.00%");
    assert.equal(zero.remainingFormatted, "100");
  });

  it("rejects empty, non-finite, negative, zero maximum, and exceeded marks", () => {
    assert.equal(calculatePercentage("", "100").valid, false);
    assert.equal(calculatePercentage("NaN", "100").valid, false);
    assert.equal(calculatePercentage("Infinity", "100").valid, false);
    assert.equal(calculatePercentage("10", "1e309").valid, false);
    assert.equal(calculatePercentage("-5", "100").valid, false);
    assert.equal(calculatePercentage("10", "0").valid, false);
    assert.equal(calculatePercentage("10", "-50").valid, false);
    assert.equal(calculatePercentage("105", "100").valid, false);
  });
});

describe("calculateCountdownDays", () => {
  it("calculates future, today, and past calendar-day differences", () => {
    const today = new Date(2026, 11, 26, 23, 55, 0);
    assert.deepEqual(calculateCountdownDays("2026-12-26", today), { valid: true, days: 0 });
    assert.deepEqual(calculateCountdownDays("2026-12-27", today), { valid: true, days: 1 });
    assert.deepEqual(calculateCountdownDays("2026-12-25", today), { valid: true, days: -1 });
    assert.deepEqual(calculateCountdownDays("2027-01-05", today), { valid: true, days: 10 });
  });

  it("stays exact across DST transition dates and leap years", () => {
    assert.deepEqual(
      calculateCountdownDays("2026-03-09", new Date(2026, 2, 7, 12, 0, 0)),
      { valid: true, days: 2 }
    );
    assert.deepEqual(
      calculateCountdownDays("2026-11-02", new Date(2026, 9, 31, 12, 0, 0)),
      { valid: true, days: 2 }
    );
    assert.deepEqual(
      calculateCountdownDays("2024-03-01", new Date(2024, 1, 28, 12, 0, 0)),
      { valid: true, days: 2 }
    );
  });

  it("rejects malformed and impossible calendar dates", () => {
    assert.equal(calculateCountdownDays("2026-02-30").valid, false);
    assert.equal(calculateCountdownDays("2025-02-29").valid, false);
    assert.equal(calculateCountdownDays("2026-13-01").valid, false);
    assert.equal(calculateCountdownDays("not-a-date").valid, false);
    assert.equal(calculateCountdownDays("").valid, false);
  });
});

describe("calculateWordStats", () => {
  it("counts words, characters, and reading time accurately", () => {
    assert.deepEqual(calculateWordStats(""), { words: 0, characters: 0, readingMinutes: 0 });
    assert.deepEqual(calculateWordStats("   \n\t  "), { words: 0, characters: 7, readingMinutes: 0 });
    assert.deepEqual(calculateWordStats("Hello   world\nfrom StudentKit"), {
      words: 4,
      characters: 29,
      readingMinutes: 1,
    });
    const twoHundredOne = Array.from({ length: 201 }, () => "word").join(" ");
    assert.equal(calculateWordStats(twoHundredOne).readingMinutes, 2);
  });
});

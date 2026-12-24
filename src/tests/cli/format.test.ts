import { describe, expect, test } from "bun:test";
import { charsToTokens, formatCompact } from "../../cli/helpers/format";

describe("formatCompact", () => {
  test("formats numbers below 1000 as-is", () => {
    expect(formatCompact(0)).toBe("0");
    expect(formatCompact(1)).toBe("1");
    expect(formatCompact(500)).toBe("500");
    expect(formatCompact(999)).toBe("999");
  });

  test("formats thousands with k suffix", () => {
    expect(formatCompact(1000)).toBe("1k");
    expect(formatCompact(5000)).toBe("5k");
  });

  test("shows decimal for values under 10k", () => {
    expect(formatCompact(5200)).toBe("5.2k");
    expect(formatCompact(1500)).toBe("1.5k");
    expect(formatCompact(9900)).toBe("9.9k");
  });

  test("rounds to whole number for values 10k+", () => {
    expect(formatCompact(10000)).toBe("10k");
    expect(formatCompact(52000)).toBe("52k");
    expect(formatCompact(999000)).toBe("999k");
  });

  test("formats millions with M suffix", () => {
    expect(formatCompact(1000000)).toBe("1M");
    expect(formatCompact(5000000)).toBe("5M");
  });

  test("shows decimal for values under 10M", () => {
    expect(formatCompact(1500000)).toBe("1.5M");
    expect(formatCompact(9900000)).toBe("9.9M");
  });

  test("rounds to whole number for values 10M+", () => {
    expect(formatCompact(10000000)).toBe("10M");
    expect(formatCompact(52000000)).toBe("52M");
  });
});

describe("charsToTokens", () => {
  test("approximates tokens from character count (4 chars per token)", () => {
    expect(charsToTokens(0)).toBe(0);
    expect(charsToTokens(4)).toBe(1);
    expect(charsToTokens(100)).toBe(25);
    expect(charsToTokens(1000)).toBe(250);
  });

  test("rounds to nearest integer", () => {
    expect(charsToTokens(5)).toBe(1);
    expect(charsToTokens(7)).toBe(2);
    expect(charsToTokens(10)).toBe(3);
  });
});

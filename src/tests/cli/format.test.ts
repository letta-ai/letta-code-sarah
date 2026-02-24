import { describe, expect, test } from "bun:test";
import { charsToTokens, formatCompact } from "../../cli/helpers/format";

describe("formatCompact", () => {
  test("returns plain number for values under 1000", () => {
    expect(formatCompact(0)).toBe("0");
    expect(formatCompact(1)).toBe("1");
    expect(formatCompact(500)).toBe("500");
    expect(formatCompact(999)).toBe("999");
  });

  test("formats thousands with one decimal for < 10k", () => {
    expect(formatCompact(1000)).toBe("1k");
    expect(formatCompact(1500)).toBe("1.5k");
    expect(formatCompact(5200)).toBe("5.2k");
    expect(formatCompact(9900)).toBe("9.9k");
  });

  test("formats thousands as whole number for >= 10k", () => {
    expect(formatCompact(10000)).toBe("10k");
    expect(formatCompact(52000)).toBe("52k");
    expect(formatCompact(999999)).toBe("1000k");
  });

  test("formats millions with one decimal for < 10M", () => {
    expect(formatCompact(1000000)).toBe("1M");
    expect(formatCompact(1500000)).toBe("1.5M");
    expect(formatCompact(5200000)).toBe("5.2M");
  });

  test("formats millions as whole number for >= 10M", () => {
    expect(formatCompact(10000000)).toBe("10M");
    expect(formatCompact(52000000)).toBe("52M");
  });

  test("handles boundary between hundreds and thousands", () => {
    expect(formatCompact(999)).toBe("999");
    expect(formatCompact(1000)).toBe("1k");
  });

  test("handles boundary between thousands and millions", () => {
    expect(formatCompact(999999)).toBe("1000k");
    expect(formatCompact(1000000)).toBe("1M");
  });

  test("rounds correctly at decimal boundaries", () => {
    expect(formatCompact(1050)).toBe("1.1k");
    expect(formatCompact(1049)).toBe("1k");
    expect(formatCompact(1250)).toBe("1.3k");
  });
});

describe("charsToTokens", () => {
  test("converts characters to approximate token count", () => {
    expect(charsToTokens(4)).toBe(1);
    expect(charsToTokens(8)).toBe(2);
    expect(charsToTokens(100)).toBe(25);
  });

  test("rounds to nearest integer", () => {
    expect(charsToTokens(5)).toBe(1);
    expect(charsToTokens(6)).toBe(2);
    expect(charsToTokens(7)).toBe(2);
  });

  test("returns 0 for 0 characters", () => {
    expect(charsToTokens(0)).toBe(0);
  });

  test("handles large values", () => {
    expect(charsToTokens(400000)).toBe(100000);
  });
});

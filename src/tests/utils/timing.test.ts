import { describe, expect, test } from "bun:test";
import { formatDuration, formatTimestamp } from "../../utils/timing";

describe("formatDuration", () => {
  test("formats milliseconds below 1000", () => {
    expect(formatDuration(245)).toBe("245ms");
  });

  test("formats 0ms", () => {
    expect(formatDuration(0)).toBe("0ms");
  });

  test("formats sub-millisecond values (rounds)", () => {
    expect(formatDuration(0.7)).toBe("1ms");
  });

  test("formats exactly 1000ms as seconds", () => {
    expect(formatDuration(1000)).toBe("1.00s");
  });

  test("formats seconds with 2 decimal places", () => {
    expect(formatDuration(1520)).toBe("1.52s");
  });

  test("formats large durations", () => {
    expect(formatDuration(65000)).toBe("65.00s");
  });

  test("rounds milliseconds to nearest integer", () => {
    expect(formatDuration(999)).toBe("999ms");
  });

  test("formats 999.5ms (rounds to 1000ms) as milliseconds", () => {
    // Math.round(999.5) = 1000, so displayed as "1000ms"
    expect(formatDuration(999.5)).toBe("1000ms");
  });
});

describe("formatTimestamp", () => {
  test("formats a date as HH:MM:SS.mmm", () => {
    const date = new Date("2024-01-15T12:34:56.789Z");
    expect(formatTimestamp(date)).toBe("12:34:56.789");
  });

  test("formats midnight", () => {
    const date = new Date("2024-01-01T00:00:00.000Z");
    expect(formatTimestamp(date)).toBe("00:00:00.000");
  });

  test("formats end of day", () => {
    const date = new Date("2024-12-31T23:59:59.999Z");
    expect(formatTimestamp(date)).toBe("23:59:59.999");
  });
});

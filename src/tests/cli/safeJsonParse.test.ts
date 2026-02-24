import { describe, expect, test } from "bun:test";
import {
  safeJsonParse,
  safeJsonParseOr,
} from "../../cli/helpers/safeJsonParse";

describe("safeJsonParse", () => {
  test("parses valid JSON object", () => {
    const result = safeJsonParse('{"key": "value"}');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ key: "value" });
    }
  });

  test("parses valid JSON array", () => {
    const result = safeJsonParse("[1, 2, 3]");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual([1, 2, 3]);
    }
  });

  test("parses JSON primitives", () => {
    expect(safeJsonParse('"hello"')).toEqual({
      success: true,
      data: "hello",
    });
    expect(safeJsonParse("42")).toEqual({ success: true, data: 42 });
    expect(safeJsonParse("true")).toEqual({ success: true, data: true });
    expect(safeJsonParse("null")).toEqual({ success: true, data: null });
  });

  test("returns error for invalid JSON", () => {
    const result = safeJsonParse("not json");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(typeof result.error).toBe("string");
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  test("returns error for empty string", () => {
    const result = safeJsonParse("");
    expect(result.success).toBe(false);
  });

  test("returns error for truncated JSON", () => {
    const result = safeJsonParse('{"key": ');
    expect(result.success).toBe(false);
  });

  test("handles nested objects", () => {
    const result = safeJsonParse('{"a": {"b": {"c": 1}}}');
    expect(result.success).toBe(true);
    if (result.success) {
      expect((result.data as Record<string, unknown>).a).toEqual({
        b: { c: 1 },
      });
    }
  });
});

describe("safeJsonParseOr", () => {
  test("returns parsed value for valid JSON", () => {
    expect(safeJsonParseOr('{"key": "value"}', {})).toEqual({
      key: "value",
    });
  });

  test("returns default value for invalid JSON", () => {
    expect(safeJsonParseOr("not json", { fallback: true })).toEqual({
      fallback: true,
    });
  });

  test("returns default value for empty string", () => {
    expect(safeJsonParseOr("", "default")).toBe("default");
  });

  test("returns parsed array for valid JSON array", () => {
    expect(safeJsonParseOr<number[]>("[1, 2, 3]", [])).toEqual([1, 2, 3]);
  });

  test("returns default array for invalid input", () => {
    expect(safeJsonParseOr<number[]>("{invalid", [0])).toEqual([0]);
  });

  test("returns parsed null (not default) for valid null JSON", () => {
    expect(safeJsonParseOr("null", "default")).toBeNull();
  });
});

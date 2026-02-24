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

  test("parses valid JSON string", () => {
    const result = safeJsonParse('"hello"');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe("hello");
    }
  });

  test("parses valid JSON number", () => {
    const result = safeJsonParse("42");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBe(42);
    }
  });

  test("parses null", () => {
    const result = safeJsonParse("null");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toBeNull();
    }
  });

  test("returns error for invalid JSON", () => {
    const result = safeJsonParse("{invalid json}");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBeString();
      expect(result.error.length).toBeGreaterThan(0);
    }
  });

  test("returns error for empty string", () => {
    const result = safeJsonParse("");
    expect(result.success).toBe(false);
  });

  test("returns error for plain text", () => {
    const result = safeJsonParse("just plain text");
    expect(result.success).toBe(false);
  });
});

describe("safeJsonParseOr", () => {
  test("returns parsed value for valid JSON", () => {
    expect(safeJsonParseOr('{"a": 1}', {})).toEqual({ a: 1 });
  });

  test("returns default value for invalid JSON", () => {
    expect(safeJsonParseOr("not json", { fallback: true })).toEqual({
      fallback: true,
    });
  });

  test("returns default value for empty string", () => {
    expect(safeJsonParseOr("", [])).toEqual([]);
  });

  test("returns parsed null (not default) for valid null JSON", () => {
    expect(safeJsonParseOr("null", "default")).toBeNull();
  });

  test("returns parsed false (not default) for valid false JSON", () => {
    expect(safeJsonParseOr("false", true)).toBe(false);
  });

  test("returns parsed 0 (not default) for valid 0 JSON", () => {
    expect(safeJsonParseOr("0", 99)).toBe(0);
  });
});

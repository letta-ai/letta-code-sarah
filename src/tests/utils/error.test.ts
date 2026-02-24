import { describe, expect, test } from "bun:test";
import { getErrorMessage } from "../../utils/error";

describe("getErrorMessage", () => {
  test("extracts message from Error instance", () => {
    expect(getErrorMessage(new Error("something failed"))).toBe(
      "something failed",
    );
  });

  test("handles string error", () => {
    expect(getErrorMessage("raw string error")).toBe("raw string error");
  });

  test("handles number error", () => {
    expect(getErrorMessage(42)).toBe("42");
  });

  test("handles null", () => {
    expect(getErrorMessage(null)).toBe("null");
  });

  test("handles undefined", () => {
    expect(getErrorMessage(undefined)).toBe("undefined");
  });

  test("handles object error", () => {
    const result = getErrorMessage({ code: 500 });
    expect(result).toBe("[object Object]");
  });

  test("extracts message from TypeError", () => {
    expect(getErrorMessage(new TypeError("type error msg"))).toBe(
      "type error msg",
    );
  });
});

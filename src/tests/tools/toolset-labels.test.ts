import { describe, expect, test } from "bun:test";
import {
  formatToolsetName,
  TOOLSET_DISPLAY_NAMES,
} from "../../tools/toolset-labels";

describe("formatToolsetName", () => {
  test("returns display name for known toolset IDs", () => {
    expect(formatToolsetName("default")).toBe("Claude");
    expect(formatToolsetName("codex")).toBe("Codex");
    expect(formatToolsetName("codex_snake")).toBe("Codex (snake_case)");
    expect(formatToolsetName("gemini")).toBe("Gemini");
    expect(formatToolsetName("gemini_snake")).toBe("Gemini (snake_case)");
    expect(formatToolsetName("none")).toBe("None");
    expect(formatToolsetName("auto")).toBe("Auto");
  });

  test("returns 'Unknown' for undefined input", () => {
    expect(formatToolsetName(undefined)).toBe("Unknown");
  });

  test("returns 'Unknown' for empty string", () => {
    expect(formatToolsetName("")).toBe("Unknown");
  });

  test("returns the ID itself for unknown toolset IDs", () => {
    expect(formatToolsetName("custom_toolset")).toBe("custom_toolset");
    expect(formatToolsetName("something_new")).toBe("something_new");
  });
});

describe("TOOLSET_DISPLAY_NAMES", () => {
  test("contains expected keys", () => {
    const keys = Object.keys(TOOLSET_DISPLAY_NAMES);
    expect(keys).toContain("default");
    expect(keys).toContain("codex");
    expect(keys).toContain("gemini");
    expect(keys).toContain("none");
    expect(keys).toContain("auto");
  });
});

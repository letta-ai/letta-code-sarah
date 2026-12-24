import { describe, expect, test } from "bun:test";
import {
  normalizePermissionRule,
  permissionRulesEquivalent,
} from "../../permissions/rule-normalization";

describe("normalizePermissionRule", () => {
  test("normalizes plain tool name to canonical form", () => {
    expect(normalizePermissionRule("shell")).toBe("Bash");
    expect(normalizePermissionRule("read_file")).toBe("Read");
    expect(normalizePermissionRule("write_file")).toBe("Write");
  });

  test("keeps canonical tool names unchanged", () => {
    expect(normalizePermissionRule("Bash")).toBe("Bash");
    expect(normalizePermissionRule("Read")).toBe("Read");
    expect(normalizePermissionRule("Edit")).toBe("Edit");
  });

  test("normalizes shell tool with payload", () => {
    expect(normalizePermissionRule("shell(ls -la)")).toBe("Bash(ls -la)");
    expect(normalizePermissionRule("Bash( npm install )")).toBe(
      "Bash(npm install)",
    );
  });

  test("normalizes file tool with path payload", () => {
    expect(normalizePermissionRule("read_file(/path/to/file)")).toBe(
      "Read(/path/to/file)",
    );
    expect(
      normalizePermissionRule("write_file(C:\\Users\\test\\file.txt)"),
    ).toBe("Write(C:/Users/test/file.txt)");
  });

  test("normalizes unknown tool with payload (trims only)", () => {
    expect(normalizePermissionRule("CustomTool( arg )")).toBe(
      "CustomTool(arg)",
    );
  });

  test("handles whitespace in tool name", () => {
    expect(normalizePermissionRule("  Bash  ")).toBe("Bash");
  });

  test("returns unknown tool names as-is", () => {
    expect(normalizePermissionRule("MySpecialTool")).toBe("MySpecialTool");
  });
});

describe("permissionRulesEquivalent", () => {
  test("considers equivalent shell tool aliases", () => {
    expect(permissionRulesEquivalent("shell", "Bash")).toBe(true);
    expect(permissionRulesEquivalent("ShellCommand", "Bash")).toBe(true);
  });

  test("considers equivalent file tool aliases", () => {
    expect(permissionRulesEquivalent("read_file", "Read")).toBe(true);
    expect(permissionRulesEquivalent("ReadFileGemini", "read_file")).toBe(true);
  });

  test("returns false for different tools", () => {
    expect(permissionRulesEquivalent("Read", "Write")).toBe(false);
    expect(permissionRulesEquivalent("Bash", "Edit")).toBe(false);
  });

  test("compares tools with payloads correctly", () => {
    expect(permissionRulesEquivalent("shell(ls -la)", "Bash(ls -la)")).toBe(
      true,
    );
    expect(permissionRulesEquivalent("shell(ls)", "Bash(pwd)")).toBe(false);
  });

  test("handles path normalization in comparison", () => {
    expect(
      permissionRulesEquivalent(
        "read_file(C:\\Users\\file.txt)",
        "Read(C:/Users/file.txt)",
      ),
    ).toBe(true);
  });
});

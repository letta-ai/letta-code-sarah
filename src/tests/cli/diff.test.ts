import { describe, expect, test } from "bun:test";
import type {
  AdvancedEditInput,
  AdvancedMultiEditInput,
  AdvancedWriteInput,
} from "../../cli/helpers/diff";
import {
  computeAdvancedDiff,
  parsePatchToAdvancedDiff,
} from "../../cli/helpers/diff";

describe("computeAdvancedDiff", () => {
  describe("write operations", () => {
    test("computes diff for writing new file", () => {
      const input: AdvancedWriteInput = {
        kind: "write",
        filePath: "/tmp/test/new-file.ts",
        content: "const x = 1;\n",
      };
      const result = computeAdvancedDiff(input, { oldStrOverride: "" });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.fileName).toBe("new-file.ts");
        expect(result.oldStr).toBe("");
        expect(result.newStr).toBe("const x = 1;\n");
        expect(result.hunks.length).toBeGreaterThan(0);
      }
    });

    test("computes diff for overwriting existing file", () => {
      const input: AdvancedWriteInput = {
        kind: "write",
        filePath: "/tmp/test/existing.ts",
        content: "const y = 2;\n",
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: "const x = 1;\n",
      });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.oldStr).toBe("const x = 1;\n");
        expect(result.newStr).toBe("const y = 2;\n");
      }
    });

    test("produces no hunks when content is identical", () => {
      const input: AdvancedWriteInput = {
        kind: "write",
        filePath: "/tmp/test/same.ts",
        content: "const x = 1;\n",
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: "const x = 1;\n",
      });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.hunks.length).toBe(0);
      }
    });
  });

  describe("edit operations", () => {
    test("computes diff for single edit (first occurrence)", () => {
      const oldContent = "const x = 1;\nconst y = 2;\nconst z = 3;\n";
      const input: AdvancedEditInput = {
        kind: "edit",
        filePath: "/tmp/test/edit.ts",
        oldString: "const y = 2;",
        newString: "const y = 42;",
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: oldContent,
      });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.newStr).toContain("const y = 42;");
        expect(result.newStr).toContain("const x = 1;");
        expect(result.newStr).toContain("const z = 3;");
      }
    });

    test("returns unpreviewable when old_string not found", () => {
      const input: AdvancedEditInput = {
        kind: "edit",
        filePath: "/tmp/test/edit.ts",
        oldString: "nonexistent",
        newString: "replacement",
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: "some content",
      });
      expect(result.mode).toBe("unpreviewable");
    });

    test("computes diff for replace_all edit", () => {
      const oldContent = "foo bar foo baz foo\n";
      const input: AdvancedEditInput = {
        kind: "edit",
        filePath: "/tmp/test/replace.ts",
        oldString: "foo",
        newString: "qux",
        replaceAll: true,
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: oldContent,
      });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.newStr).toBe("qux bar qux baz qux\n");
      }
    });
  });

  describe("multi_edit operations", () => {
    test("applies multiple sequential edits", () => {
      const oldContent = "line1\nline2\nline3\n";
      const input: AdvancedMultiEditInput = {
        kind: "multi_edit",
        filePath: "/tmp/test/multi.ts",
        edits: [
          { old_string: "line1", new_string: "LINE1" },
          { old_string: "line3", new_string: "LINE3" },
        ],
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: oldContent,
      });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.newStr).toBe("LINE1\nline2\nLINE3\n");
      }
    });

    test("returns unpreviewable when multi_edit has unfound string", () => {
      const input: AdvancedMultiEditInput = {
        kind: "multi_edit",
        filePath: "/tmp/test/multi.ts",
        edits: [{ old_string: "missing", new_string: "new" }],
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: "some content",
      });
      expect(result.mode).toBe("unpreviewable");
    });

    test("returns unpreviewable for ambiguous multi_edit (multiple matches)", () => {
      const oldContent = "foo\nfoo\n";
      const input: AdvancedMultiEditInput = {
        kind: "multi_edit",
        filePath: "/tmp/test/ambiguous.ts",
        edits: [{ old_string: "foo", new_string: "bar" }],
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: oldContent,
      });
      expect(result.mode).toBe("unpreviewable");
      if (result.mode === "unpreviewable") {
        expect(result.reason).toContain("Multiple matches");
      }
    });

    test("multi_edit with replace_all handles multiple occurrences", () => {
      const oldContent = "foo\nfoo\nbar\n";
      const input: AdvancedMultiEditInput = {
        kind: "multi_edit",
        filePath: "/tmp/test/replaceall.ts",
        edits: [{ old_string: "foo", new_string: "baz", replace_all: true }],
      };
      const result = computeAdvancedDiff(input, {
        oldStrOverride: oldContent,
      });
      expect(result.mode).toBe("advanced");
      if (result.mode === "advanced") {
        expect(result.newStr).toBe("baz\nbaz\nbar\n");
      }
    });
  });

  describe("file not readable", () => {
    test("returns fallback for edit when file cannot be read", () => {
      const input: AdvancedEditInput = {
        kind: "edit",
        filePath: "/nonexistent/path/file.ts",
        oldString: "foo",
        newString: "bar",
      };
      // Don't pass oldStrOverride so it tries to read from disk
      const result = computeAdvancedDiff(input);
      expect(result.mode).toBe("fallback");
      if (result.mode === "fallback") {
        expect(result.reason).toBe("File not readable");
      }
    });

    test("write to nonexistent file treats as empty old content", () => {
      const input: AdvancedWriteInput = {
        kind: "write",
        filePath: "/nonexistent/path/newfile.ts",
        content: "new content\n",
      };
      const result = computeAdvancedDiff(input);
      expect(result.mode).toBe("advanced");
    });
  });
});

describe("parsePatchToAdvancedDiff", () => {
  test("parses simple patch with additions and deletions", () => {
    const patchLines = [
      "@@ -1,3 +1,3 @@",
      " line1",
      "-line2",
      "+LINE2",
      " line3",
    ];
    const result = parsePatchToAdvancedDiff(patchLines, "/tmp/test/file.ts");
    expect(result).not.toBeNull();
    if (result) {
      expect(result.mode).toBe("advanced");
      expect(result.fileName).toBe("file.ts");
      expect(result.hunks.length).toBe(1);
      expect(result.hunks[0].oldStart).toBe(1);
      expect(result.hunks[0].newStart).toBe(1);
      expect(result.hunks[0].lines.length).toBe(4);
    }
  });

  test("parses multiple hunks", () => {
    const patchLines = [
      "@@ -1,2 +1,2 @@",
      "-old1",
      "+new1",
      " context",
      "@@ -10,2 +10,2 @@",
      "-old2",
      "+new2",
      " context2",
    ];
    const result = parsePatchToAdvancedDiff(patchLines, "/tmp/test/multi.ts");
    expect(result).not.toBeNull();
    if (result) {
      expect(result.hunks.length).toBe(2);
      expect(result.hunks[0].oldStart).toBe(1);
      expect(result.hunks[1].oldStart).toBe(10);
    }
  });

  test("returns null for empty patch", () => {
    const result = parsePatchToAdvancedDiff([], "/tmp/test/empty.ts");
    expect(result).toBeNull();
  });

  test("handles patch without @@ header (implicit first hunk)", () => {
    const patchLines = [" context", "-removed", "+added"];
    const result = parsePatchToAdvancedDiff(patchLines, "/tmp/test/nohdr.ts");
    expect(result).not.toBeNull();
    if (result) {
      expect(result.hunks.length).toBe(1);
      expect(result.hunks[0].oldStart).toBe(1);
      expect(result.hunks[0].newStart).toBe(1);
    }
  });

  test("handles empty lines as context", () => {
    const patchLines = ["@@ -1,3 +1,3 @@", "+added", "", "-removed"];
    const result = parsePatchToAdvancedDiff(
      patchLines,
      "/tmp/test/emptylines.ts",
    );
    expect(result).not.toBeNull();
    if (result) {
      expect(result.hunks[0].lines.length).toBe(3);
      // Empty line should become a context " " line
      expect(result.hunks[0].lines[1].raw).toBe(" ");
    }
  });

  test("extracts correct file name from path", () => {
    const patchLines = ["@@ -1,1 +1,1 @@", "-old", "+new"];
    const result = parsePatchToAdvancedDiff(
      patchLines,
      "/deeply/nested/path/to/file.tsx",
    );
    expect(result?.fileName).toBe("file.tsx");
  });
});

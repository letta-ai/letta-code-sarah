import { describe, expect, test } from "bun:test";
import {
  canonicalizePathLike,
  canonicalToolName,
  isFileToolName,
  isShellToolName,
} from "../../permissions/canonical";

describe("canonicalToolName", () => {
  test("maps shell tool variants to Bash", () => {
    expect(canonicalToolName("shell")).toBe("Bash");
    expect(canonicalToolName("Shell")).toBe("Bash");
    expect(canonicalToolName("shell_command")).toBe("Bash");
    expect(canonicalToolName("ShellCommand")).toBe("Bash");
    expect(canonicalToolName("run_shell_command")).toBe("Bash");
    expect(canonicalToolName("RunShellCommand")).toBe("Bash");
    expect(canonicalToolName("Bash")).toBe("Bash");
  });

  test("maps read tool variants to Read", () => {
    expect(canonicalToolName("read_file")).toBe("Read");
    expect(canonicalToolName("ReadFile")).toBe("Read");
    expect(canonicalToolName("read_file_gemini")).toBe("Read");
    expect(canonicalToolName("ReadFileGemini")).toBe("Read");
    expect(canonicalToolName("Read")).toBe("Read");
  });

  test("maps write tool variants to Write", () => {
    expect(canonicalToolName("write_file")).toBe("Write");
    expect(canonicalToolName("WriteFile")).toBe("Write");
    expect(canonicalToolName("write_file_gemini")).toBe("Write");
    expect(canonicalToolName("WriteFileGemini")).toBe("Write");
    expect(canonicalToolName("Write")).toBe("Write");
  });

  test("maps edit tool variants to Edit", () => {
    expect(canonicalToolName("Edit")).toBe("Edit");
    expect(canonicalToolName("MultiEdit")).toBe("Edit");
    expect(canonicalToolName("NotebookEdit")).toBe("Edit");
    expect(canonicalToolName("replace")).toBe("Edit");
    expect(canonicalToolName("Replace")).toBe("Edit");
  });

  test("maps glob tool variants to Glob", () => {
    expect(canonicalToolName("Glob")).toBe("Glob");
    expect(canonicalToolName("glob_gemini")).toBe("Glob");
    expect(canonicalToolName("GlobGemini")).toBe("Glob");
  });

  test("maps grep tool variants to Grep", () => {
    expect(canonicalToolName("Grep")).toBe("Grep");
    expect(canonicalToolName("grep_files")).toBe("Grep");
    expect(canonicalToolName("GrepFiles")).toBe("Grep");
    expect(canonicalToolName("search_file_content")).toBe("Grep");
    expect(canonicalToolName("SearchFileContent")).toBe("Grep");
  });

  test("maps list tool variants to ListDir", () => {
    expect(canonicalToolName("list_dir")).toBe("ListDir");
    expect(canonicalToolName("ListDir")).toBe("ListDir");
    expect(canonicalToolName("list_directory")).toBe("ListDir");
    expect(canonicalToolName("ListDirectory")).toBe("ListDir");
    expect(canonicalToolName("LS")).toBe("ListDir");
  });

  test("maps task tool variants to Task", () => {
    expect(canonicalToolName("Task")).toBe("Task");
    expect(canonicalToolName("task")).toBe("Task");
  });

  test("returns unknown tools unchanged", () => {
    expect(canonicalToolName("CustomTool")).toBe("CustomTool");
    expect(canonicalToolName("unknown")).toBe("unknown");
  });
});

describe("isShellToolName", () => {
  test("returns true for shell tools", () => {
    expect(isShellToolName("Bash")).toBe(true);
    expect(isShellToolName("shell")).toBe(true);
    expect(isShellToolName("ShellCommand")).toBe(true);
  });

  test("returns false for non-shell tools", () => {
    expect(isShellToolName("Read")).toBe(false);
    expect(isShellToolName("Edit")).toBe(false);
    expect(isShellToolName("CustomTool")).toBe(false);
  });
});

describe("isFileToolName", () => {
  test("returns true for file tools", () => {
    expect(isFileToolName("Read")).toBe(true);
    expect(isFileToolName("Write")).toBe(true);
    expect(isFileToolName("Edit")).toBe(true);
    expect(isFileToolName("Glob")).toBe(true);
    expect(isFileToolName("Grep")).toBe(true);
    expect(isFileToolName("ListDir")).toBe(true);
  });

  test("returns true for aliases of file tools", () => {
    expect(isFileToolName("read_file")).toBe(true);
    expect(isFileToolName("write_file")).toBe(true);
    expect(isFileToolName("MultiEdit")).toBe(true);
    expect(isFileToolName("glob_gemini")).toBe(true);
    expect(isFileToolName("grep_files")).toBe(true);
    expect(isFileToolName("LS")).toBe(true);
  });

  test("returns false for non-file tools", () => {
    expect(isFileToolName("Bash")).toBe(false);
    expect(isFileToolName("Task")).toBe(false);
    expect(isFileToolName("CustomTool")).toBe(false);
  });
});

describe("canonicalizePathLike", () => {
  test("replaces backslashes with forward slashes", () => {
    expect(canonicalizePathLike("C:\\Users\\test\\file.txt")).toBe(
      "C:/Users/test/file.txt",
    );
  });

  test("trims whitespace", () => {
    expect(canonicalizePathLike("  /path/to/file  ")).toBe("/path/to/file");
  });

  test("strips leading slashes from Windows drive paths", () => {
    expect(canonicalizePathLike("/C:/Users/test")).toBe("C:/Users/test");
    expect(canonicalizePathLike("///C:/Users/test")).toBe("C:/Users/test");
  });

  test("uppercases drive letters", () => {
    expect(canonicalizePathLike("c:/Users/test")).toBe("C:/Users/test");
  });

  test("leaves Unix paths unchanged", () => {
    expect(canonicalizePathLike("/home/user/file.ts")).toBe(
      "/home/user/file.ts",
    );
  });
});

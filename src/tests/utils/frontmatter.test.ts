import { describe, expect, test } from "bun:test";
import {
  generateFrontmatter,
  getStringField,
  parseCommaSeparatedList,
  parseFrontmatter,
} from "../../utils/frontmatter";

describe("parseCommaSeparatedList", () => {
  test("returns empty array for undefined", () => {
    expect(parseCommaSeparatedList(undefined)).toEqual([]);
  });

  test("returns empty array for empty string", () => {
    expect(parseCommaSeparatedList("")).toEqual([]);
  });

  test("returns empty array for whitespace-only string", () => {
    expect(parseCommaSeparatedList("   ")).toEqual([]);
  });

  test("parses single item", () => {
    expect(parseCommaSeparatedList("hello")).toEqual(["hello"]);
  });

  test("parses multiple items and trims whitespace", () => {
    expect(parseCommaSeparatedList("a, b , c")).toEqual(["a", "b", "c"]);
  });

  test("filters out empty entries from trailing commas", () => {
    expect(parseCommaSeparatedList("a,b,")).toEqual(["a", "b"]);
  });

  test("handles items with special characters", () => {
    expect(parseCommaSeparatedList("*.ts, *.tsx, *.js")).toEqual([
      "*.ts",
      "*.tsx",
      "*.js",
    ]);
  });
});

describe("getStringField", () => {
  test("returns string value for string field", () => {
    expect(getStringField({ name: "hello" }, "name")).toBe("hello");
  });

  test("returns undefined for missing field", () => {
    expect(getStringField({}, "name")).toBeUndefined();
  });

  test("returns undefined for array field", () => {
    expect(getStringField({ tags: ["a", "b"] }, "tags")).toBeUndefined();
  });
});

describe("parseFrontmatter", () => {
  test("returns empty frontmatter and full body for content without frontmatter", () => {
    const result = parseFrontmatter("Just some content");
    expect(result.frontmatter).toEqual({});
    expect(result.body).toBe("Just some content");
  });

  test("parses simple key-value frontmatter", () => {
    const content =
      "---\nname: My Skill\ndescription: A test\n---\nBody content";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.name).toBe("My Skill");
    expect(result.frontmatter.description).toBe("A test");
    expect(result.body).toBe("Body content");
  });

  test("parses array values in frontmatter", () => {
    const content =
      "---\ntags:\n  - alpha\n  - beta\n  - gamma\n---\nSome body";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.tags).toEqual(["alpha", "beta", "gamma"]);
    expect(result.body).toBe("Some body");
  });

  test("handles mixed key-value and array fields", () => {
    const content =
      "---\nname: Test\ntags:\n  - a\n  - b\nglobs: *.ts\n---\nBody";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.name).toBe("Test");
    expect(result.frontmatter.tags).toEqual(["a", "b"]);
    expect(result.frontmatter.globs).toBe("*.ts");
    expect(result.body).toBe("Body");
  });

  test("trims body content", () => {
    const content = "---\nkey: val\n---\n\n  Body with whitespace  \n\n";
    const result = parseFrontmatter(content);
    expect(result.body).toBe("Body with whitespace");
  });

  test("returns empty frontmatter for malformed frontmatter", () => {
    const content = "---\nno closing fence\nContent here";
    const result = parseFrontmatter(content);
    expect(result.frontmatter).toEqual({});
    expect(result.body).toBe(content);
  });
});

describe("generateFrontmatter", () => {
  test("generates simple key-value frontmatter", () => {
    const result = generateFrontmatter({ name: "Test", version: "1.0" });
    expect(result).toBe("---\nname: Test\nversion: 1.0\n---");
  });

  test("generates array values", () => {
    const result = generateFrontmatter({ tags: ["a", "b", "c"] });
    expect(result).toBe("---\ntags:\n  - a\n  - b\n  - c\n---");
  });

  test("skips undefined values", () => {
    const result = generateFrontmatter({
      name: "Test",
      missing: undefined,
      version: "1.0",
    });
    expect(result).toBe("---\nname: Test\nversion: 1.0\n---");
  });

  test("skips empty arrays", () => {
    const result = generateFrontmatter({ name: "Test", tags: [] });
    expect(result).toBe("---\nname: Test\n---");
  });

  test("generates mixed key-value and array frontmatter", () => {
    const result = generateFrontmatter({
      name: "Skill",
      tags: ["a", "b"],
      description: "A description",
    });
    expect(result).toBe(
      "---\nname: Skill\ntags:\n  - a\n  - b\ndescription: A description\n---",
    );
  });
});

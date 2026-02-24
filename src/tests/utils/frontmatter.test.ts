import { describe, expect, test } from "bun:test";
import {
  generateFrontmatter,
  getStringField,
  parseCommaSeparatedList,
  parseFrontmatter,
} from "../../utils/frontmatter";

describe("parseCommaSeparatedList", () => {
  test("parses comma-separated values", () => {
    expect(parseCommaSeparatedList("a, b, c")).toEqual(["a", "b", "c"]);
  });

  test("trims whitespace around values", () => {
    expect(parseCommaSeparatedList("  foo ,  bar  , baz  ")).toEqual([
      "foo",
      "bar",
      "baz",
    ]);
  });

  test("returns empty array for undefined", () => {
    expect(parseCommaSeparatedList(undefined)).toEqual([]);
  });

  test("returns empty array for empty string", () => {
    expect(parseCommaSeparatedList("")).toEqual([]);
  });

  test("returns empty array for whitespace-only string", () => {
    expect(parseCommaSeparatedList("   ")).toEqual([]);
  });

  test("filters out empty segments from trailing commas", () => {
    expect(parseCommaSeparatedList("a, b,")).toEqual(["a", "b"]);
  });

  test("handles single value", () => {
    expect(parseCommaSeparatedList("hello")).toEqual(["hello"]);
  });

  test("filters out segments that are only whitespace", () => {
    expect(parseCommaSeparatedList("a, , b")).toEqual(["a", "b"]);
  });
});

describe("getStringField", () => {
  test("returns string value for string field", () => {
    expect(getStringField({ name: "test" }, "name")).toBe("test");
  });

  test("returns undefined for missing field", () => {
    expect(getStringField({ name: "test" }, "missing")).toBeUndefined();
  });

  test("returns undefined for array field", () => {
    expect(getStringField({ tags: ["a", "b"] }, "tags")).toBeUndefined();
  });

  test("returns empty string for empty string field", () => {
    expect(getStringField({ name: "" }, "name")).toBe("");
  });
});

describe("parseFrontmatter", () => {
  test("parses simple key-value frontmatter", () => {
    const content =
      "---\ntitle: Hello World\nauthor: Jane\n---\nBody text here";
    const result = parseFrontmatter(content);
    expect(result.frontmatter).toEqual({
      title: "Hello World",
      author: "Jane",
    });
    expect(result.body).toBe("Body text here");
  });

  test("returns empty frontmatter when no delimiters present", () => {
    const content = "Just some regular text";
    const result = parseFrontmatter(content);
    expect(result.frontmatter).toEqual({});
    expect(result.body).toBe("Just some regular text");
  });

  test("parses array values with dash syntax", () => {
    const content = "---\ntags:\n  - javascript\n  - typescript\n---\nContent";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.tags).toEqual(["javascript", "typescript"]);
    expect(result.body).toBe("Content");
  });

  test("handles mixed key-value and array fields", () => {
    const content =
      "---\ntitle: My Post\ntags:\n  - tag1\n  - tag2\nauthor: John\n---\nBody";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.title).toBe("My Post");
    expect(result.frontmatter.tags).toEqual(["tag1", "tag2"]);
    expect(result.frontmatter.author).toBe("John");
  });

  test("trims body whitespace", () => {
    const content = "---\ntitle: Test\n---\n\n  Hello World  \n";
    const result = parseFrontmatter(content);
    expect(result.body).toBe("Hello World");
  });

  test("treats content with empty body after closing delimiter as no frontmatter", () => {
    // The regex requires some content after the closing ---\n,
    // so an empty body means frontmatter is not parsed
    const content = "---\ntitle: Test\n---\n";
    const result = parseFrontmatter(content);
    expect(result.frontmatter).toEqual({});
    expect(result.body).toBe(content);
  });

  test("parses frontmatter when body has at least whitespace", () => {
    const content = "---\ntitle: Test\n---\n ";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.title).toBe("Test");
    expect(result.body).toBe("");
  });

  test("handles colons in values", () => {
    const content = "---\nurl: https://example.com\n---\nBody";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.url).toBe("https://example.com");
  });

  test("handles frontmatter with trailing array at end", () => {
    const content = "---\nitems:\n  - first\n  - second\n---\nBody";
    const result = parseFrontmatter(content);
    expect(result.frontmatter.items).toEqual(["first", "second"]);
  });
});

describe("generateFrontmatter", () => {
  test("generates simple key-value frontmatter", () => {
    const result = generateFrontmatter({ title: "Hello", author: "Jane" });
    expect(result).toBe("---\ntitle: Hello\nauthor: Jane\n---");
  });

  test("generates array values with dash syntax", () => {
    const result = generateFrontmatter({
      tags: ["javascript", "typescript"],
    });
    expect(result).toBe("---\ntags:\n  - javascript\n  - typescript\n---");
  });

  test("skips undefined values", () => {
    const result = generateFrontmatter({
      title: "Hello",
      author: undefined,
      tags: ["a"],
    });
    expect(result).toBe("---\ntitle: Hello\ntags:\n  - a\n---");
  });

  test("skips empty arrays", () => {
    const result = generateFrontmatter({ title: "Hello", tags: [] });
    expect(result).toBe("---\ntitle: Hello\n---");
  });

  test("generates empty frontmatter for empty object", () => {
    const result = generateFrontmatter({});
    expect(result).toBe("---\n---");
  });
});

describe("frontmatter roundtrip", () => {
  test("generate then parse preserves key-value data", () => {
    const data = { title: "Test", description: "A test document" };
    const generated = generateFrontmatter(data);
    const parsed = parseFrontmatter(`${generated}\nBody content`);
    expect(parsed.frontmatter.title).toBe("Test");
    expect(parsed.frontmatter.description).toBe("A test document");
    expect(parsed.body).toBe("Body content");
  });

  test("generate then parse preserves array data", () => {
    const data = { tags: ["a", "b", "c"] };
    const generated = generateFrontmatter(data);
    // parseFrontmatter requires body content after closing ---
    const parsed = parseFrontmatter(`${generated}\nBody`);
    expect(parsed.frontmatter.tags).toEqual(["a", "b", "c"]);
    expect(parsed.body).toBe("Body");
  });
});

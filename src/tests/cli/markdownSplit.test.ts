import { describe, expect, test } from "bun:test";
import { findLastSafeSplitPoint } from "../../cli/helpers/markdownSplit";

describe("findLastSafeSplitPoint", () => {
  test("returns content.length for short content (below MIN_SPLIT_LENGTH)", () => {
    const content = "Short paragraph.\n\nAnother paragraph.";
    expect(findLastSafeSplitPoint(content)).toBe(content.length);
  });

  test("returns content.length for empty string", () => {
    expect(findLastSafeSplitPoint("")).toBe(0);
  });

  test("finds split point at double newline for long content", () => {
    // Build content that exceeds MIN_SPLIT_LENGTH (1500)
    const paragraph1 = "A".repeat(800);
    const paragraph2 = "B".repeat(800);
    const content = `${paragraph1}\n\n${paragraph2}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Should split after the \n\n (at position 802)
    expect(splitPoint).toBe(802);
    expect(content[splitPoint - 1]).toBe("\n");
  });

  test("does not split inside a code block", () => {
    // Create content with a code block containing \n\n
    const prefix = "A".repeat(800);
    const codeBlock = "```\ncode\n\nmore code\n```";
    const suffix = "B".repeat(800);
    const content = `${prefix}\n\n${codeBlock}\n\n${suffix}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // The last \n\n is after the code block closes, so the split should be after the code block
    expect(splitPoint).toBeGreaterThan(prefix.length);
    // Make sure the split is not inside the code block
    const beforeSplit = content.slice(0, splitPoint);
    const openFences = (beforeSplit.match(/(?:^|\n)```/g) || []).length;
    expect(openFences % 2).toBe(0); // Even number means we're outside code block
  });

  test("splits before enclosing code block when content ends inside one", () => {
    // Content that ends in the middle of a code block, must exceed MIN_SPLIT_LENGTH (1500)
    const prefix = "A".repeat(1200);
    const codeBlockStart = `\`\`\`python\n${"x".repeat(400)}\nmore code`;
    const content = `${prefix}\n\n${codeBlockStart}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Should split before the unclosed code block (at or before the fence)
    expect(splitPoint).toBeLessThanOrEqual(content.indexOf("```python"));
  });

  test("returns content.length when no safe split point exists", () => {
    // Long content with no double newlines
    const content = "A".repeat(2000);
    expect(findLastSafeSplitPoint(content)).toBe(content.length);
  });

  test("finds the LAST safe split point", () => {
    const part1 = "A".repeat(600);
    const part2 = "B".repeat(600);
    const part3 = "C".repeat(600);
    const content = `${part1}\n\n${part2}\n\n${part3}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Should find the second \n\n (the later one)
    const secondDoubleNewline = content.lastIndexOf("\n\n");
    expect(splitPoint).toBe(secondDoubleNewline + 2);
  });
});

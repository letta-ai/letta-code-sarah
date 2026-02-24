import { describe, expect, test } from "bun:test";
import { findLastSafeSplitPoint } from "../../cli/helpers/markdownSplit";

describe("findLastSafeSplitPoint", () => {
  test("returns content.length for short content (below MIN_SPLIT_LENGTH)", () => {
    const short = "Hello world\n\nSecond paragraph";
    expect(findLastSafeSplitPoint(short)).toBe(short.length);
  });

  test("returns content.length for content just under 1500 chars", () => {
    const content = "a".repeat(1499);
    expect(findLastSafeSplitPoint(content)).toBe(content.length);
  });

  test("finds paragraph boundary in long content", () => {
    // Create content over 1500 chars with a paragraph break
    const firstParagraph = "A".repeat(800);
    const secondParagraph = "B".repeat(800);
    const content = `${firstParagraph}\n\n${secondParagraph}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Split point should be right after the \n\n
    expect(splitPoint).toBe(firstParagraph.length + 2);
  });

  test("finds last paragraph boundary when multiple exist", () => {
    const p1 = "A".repeat(500);
    const p2 = "B".repeat(500);
    const p3 = "C".repeat(600);
    const content = `${p1}\n\n${p2}\n\n${p3}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Should split at the LAST \n\n (before p3)
    const expectedSplit = p1.length + 2 + p2.length + 2;
    expect(splitPoint).toBe(expectedSplit);
  });

  test("does not split inside a code block", () => {
    // The \n\n is inside a code block, so it should not be used as a split point
    const beforeCode = "A".repeat(500);
    const codeBlock = "```\ncode line 1\n\ncode line 2\n```";
    const afterCode = "B".repeat(1000);
    const content = `${beforeCode}\n\n${codeBlock}\n\n${afterCode}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Should split at a \n\n that is NOT inside the code block
    // The last safe \n\n is the one after the code block (before afterCode)
    expect(splitPoint).toBeGreaterThan(0);
    expect(splitPoint).toBeLessThanOrEqual(content.length);
    // Verify the split is not inside the code block
    const textBeforeSplit = content.slice(0, splitPoint);
    const openFences = (textBeforeSplit.match(/^```/gm) || []).length;
    // An even number of fences means we're outside a code block
    expect(openFences % 2).toBe(0);
  });

  test("returns content.length when no paragraph boundary exists in long content", () => {
    const content = "A".repeat(2000); // Long but no \n\n
    expect(findLastSafeSplitPoint(content)).toBe(content.length);
  });

  test("handles content ending inside a code block", () => {
    const prefix = "A".repeat(500);
    // Unclosed code block at the end
    const content = `${prefix}\n\n${"B".repeat(500)}\n\n\`\`\`\ncode that is still open\n${"C".repeat(600)}`;
    const splitPoint = findLastSafeSplitPoint(content);
    // Should return a split before the code block, or the code block start
    expect(splitPoint).toBeGreaterThan(0);
    expect(splitPoint).toBeLessThanOrEqual(content.length);
  });

  test("handles empty content", () => {
    expect(findLastSafeSplitPoint("")).toBe(0);
  });

  test("handles content that is exactly MIN_SPLIT_LENGTH", () => {
    const content = "A".repeat(1500);
    // At exactly 1500 chars, it is NOT less than MIN_SPLIT_LENGTH, so it may try to split
    // But since there are no \n\n, it returns content.length
    expect(findLastSafeSplitPoint(content)).toBe(content.length);
  });
});

import { beforeEach, describe, expect, test } from "bun:test";
import {
  consumeQueuedSkillContent,
  queueSkillContent,
} from "../../tools/impl/skillContentRegistry";

describe("skillContentRegistry", () => {
  beforeEach(() => {
    // Drain any leftover content from previous tests
    consumeQueuedSkillContent();
  });

  test("returns empty array when nothing is queued", () => {
    expect(consumeQueuedSkillContent()).toEqual([]);
  });

  test("queues and consumes a single skill content entry", () => {
    queueSkillContent("call-1", "# Skill Content");
    const result = consumeQueuedSkillContent();
    expect(result).toEqual([
      { toolCallId: "call-1", content: "# Skill Content" },
    ]);
  });

  test("preserves insertion order for multiple entries", () => {
    queueSkillContent("call-1", "First");
    queueSkillContent("call-2", "Second");
    queueSkillContent("call-3", "Third");
    const result = consumeQueuedSkillContent();
    expect(result).toHaveLength(3);
    expect(result[0]?.toolCallId).toBe("call-1");
    expect(result[1]?.toolCallId).toBe("call-2");
    expect(result[2]?.toolCallId).toBe("call-3");
  });

  test("clears the queue after consuming", () => {
    queueSkillContent("call-1", "Content");
    consumeQueuedSkillContent();
    expect(consumeQueuedSkillContent()).toEqual([]);
  });

  test("allows re-queuing after consume", () => {
    queueSkillContent("call-1", "First batch");
    consumeQueuedSkillContent();

    queueSkillContent("call-2", "Second batch");
    const result = consumeQueuedSkillContent();
    expect(result).toEqual([{ toolCallId: "call-2", content: "Second batch" }]);
  });
});

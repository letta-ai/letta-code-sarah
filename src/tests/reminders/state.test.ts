import { describe, expect, test } from "bun:test";
import {
  createSharedReminderState,
  enqueueCommandIoReminder,
  enqueueToolsetChangeReminder,
  resetSharedReminderState,
} from "../../reminders/state";

describe("createSharedReminderState", () => {
  test("returns state with all default values", () => {
    const state = createSharedReminderState();
    expect(state.hasSentAgentInfo).toBe(false);
    expect(state.hasSentSessionContext).toBe(false);
    expect(state.hasInjectedSkillsReminder).toBe(false);
    expect(state.cachedSkillsReminder).toBeNull();
    expect(state.skillPathById).toEqual({});
    expect(state.lastNotifiedPermissionMode).toBeNull();
    expect(state.turnCount).toBe(0);
    expect(state.pendingSkillsReinject).toBe(false);
    expect(state.pendingReflectionTrigger).toBe(false);
    expect(state.pendingCommandIoReminders).toEqual([]);
    expect(state.pendingToolsetChangeReminders).toEqual([]);
  });
});

describe("resetSharedReminderState", () => {
  test("resets modified state back to defaults", () => {
    const state = createSharedReminderState();
    state.hasSentAgentInfo = true;
    state.turnCount = 42;
    state.pendingCommandIoReminders.push({
      input: "test",
      output: "out",
      success: true,
    });

    resetSharedReminderState(state);

    expect(state.hasSentAgentInfo).toBe(false);
    expect(state.turnCount).toBe(0);
    expect(state.pendingCommandIoReminders).toEqual([]);
  });
});

describe("enqueueCommandIoReminder", () => {
  test("adds a reminder to the queue", () => {
    const state = createSharedReminderState();
    enqueueCommandIoReminder(state, {
      input: "ls",
      output: "file.txt",
      success: true,
    });
    expect(state.pendingCommandIoReminders).toHaveLength(1);
    expect(state.pendingCommandIoReminders[0]?.input).toBe("ls");
  });

  test("adds multiple reminders", () => {
    const state = createSharedReminderState();
    enqueueCommandIoReminder(state, {
      input: "cmd1",
      output: "out1",
      success: true,
    });
    enqueueCommandIoReminder(state, {
      input: "cmd2",
      output: "out2",
      success: false,
    });
    expect(state.pendingCommandIoReminders).toHaveLength(2);
  });

  test("caps at 25 entries (drops oldest)", () => {
    const state = createSharedReminderState();
    for (let i = 0; i < 30; i++) {
      enqueueCommandIoReminder(state, {
        input: `cmd-${i}`,
        output: `out-${i}`,
        success: true,
      });
    }
    expect(state.pendingCommandIoReminders).toHaveLength(25);
    // The first 5 should be dropped, so the first remaining should be cmd-5
    expect(state.pendingCommandIoReminders[0]?.input).toBe("cmd-5");
  });
});

describe("enqueueToolsetChangeReminder", () => {
  test("adds a toolset change reminder", () => {
    const state = createSharedReminderState();
    enqueueToolsetChangeReminder(state, {
      source: "model-switch",
      previousToolset: "default",
      newToolset: "codex",
      previousTools: ["Bash", "Read"],
      newTools: ["shell_command", "read_file"],
    });
    expect(state.pendingToolsetChangeReminders).toHaveLength(1);
    expect(state.pendingToolsetChangeReminders[0]?.source).toBe("model-switch");
  });

  test("caps at 25 entries (drops oldest)", () => {
    const state = createSharedReminderState();
    for (let i = 0; i < 30; i++) {
      enqueueToolsetChangeReminder(state, {
        source: `source-${i}`,
        previousToolset: null,
        newToolset: null,
        previousTools: [],
        newTools: [],
      });
    }
    expect(state.pendingToolsetChangeReminders).toHaveLength(25);
    expect(state.pendingToolsetChangeReminders[0]?.source).toBe("source-5");
  });
});

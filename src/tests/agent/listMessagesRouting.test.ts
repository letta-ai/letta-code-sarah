import { describe, expect, test } from "bun:test";
import { resolveListMessagesRoute } from "../../agent/listMessagesRouting";

describe("resolveListMessagesRoute", () => {
  const sessionAgentId = "agent-session-123";
  const sessionConvId = "conv-session-456";

  test("uses explicit conversation_id from request when provided", () => {
    const route = resolveListMessagesRoute(
      { conversation_id: "conv-explicit-789" },
      sessionConvId,
      sessionAgentId,
    );
    expect(route).toEqual({
      kind: "conversations",
      conversationId: "conv-explicit-789",
    });
  });

  test("uses session conversation_id when not default", () => {
    const route = resolveListMessagesRoute(
      {},
      "conv-named-abc",
      sessionAgentId,
    );
    expect(route).toEqual({
      kind: "conversations",
      conversationId: "conv-named-abc",
    });
  });

  test("falls back to agents route when session conv is default", () => {
    const route = resolveListMessagesRoute({}, "default", sessionAgentId);
    expect(route).toEqual({
      kind: "agents",
      agentId: "agent-session-123",
    });
  });

  test("uses request agent_id override when session conv is default", () => {
    const route = resolveListMessagesRoute(
      { agent_id: "agent-override-999" },
      "default",
      sessionAgentId,
    );
    expect(route).toEqual({
      kind: "agents",
      agentId: "agent-override-999",
    });
  });

  test("prefers explicit conv_id over default session even when both present", () => {
    const route = resolveListMessagesRoute(
      { conversation_id: "conv-explicit", agent_id: "agent-override" },
      "default",
      sessionAgentId,
    );
    expect(route).toEqual({
      kind: "conversations",
      conversationId: "conv-explicit",
    });
  });

  test("explicit conv_id takes priority even with named session conv", () => {
    const route = resolveListMessagesRoute(
      { conversation_id: "conv-request" },
      "conv-session",
      sessionAgentId,
    );
    expect(route).toEqual({
      kind: "conversations",
      conversationId: "conv-request",
    });
  });
});

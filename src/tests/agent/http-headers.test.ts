import { describe, expect, test } from "bun:test";
import {
  getLettaCodeHeaders,
  getMcpOAuthHeaders,
} from "../../agent/http-headers";

describe("getLettaCodeHeaders", () => {
  test("includes Content-Type header", () => {
    const headers = getLettaCodeHeaders();
    expect(headers["Content-Type"]).toBe("application/json");
  });

  test("includes User-Agent header with version", () => {
    const headers = getLettaCodeHeaders();
    expect(headers["User-Agent"]).toMatch(/^letta-code\//);
  });

  test("includes X-Letta-Source header", () => {
    const headers = getLettaCodeHeaders();
    expect(headers["X-Letta-Source"]).toBe("letta-code");
  });

  test("includes Authorization header when API key is provided", () => {
    const headers = getLettaCodeHeaders("sk-test-key-123");
    expect(headers.Authorization).toBe("Bearer sk-test-key-123");
  });

  test("omits Authorization header when no API key", () => {
    const headers = getLettaCodeHeaders();
    expect(headers.Authorization).toBeUndefined();
  });

  test("omits Authorization header when API key is undefined", () => {
    const headers = getLettaCodeHeaders(undefined);
    expect(headers.Authorization).toBeUndefined();
  });
});

describe("getMcpOAuthHeaders", () => {
  test("includes all base headers from getLettaCodeHeaders", () => {
    const headers = getMcpOAuthHeaders("sk-test");
    expect(headers["Content-Type"]).toBe("application/json");
    expect(headers["User-Agent"]).toMatch(/^letta-code\//);
    expect(headers["X-Letta-Source"]).toBe("letta-code");
    expect(headers.Authorization).toBe("Bearer sk-test");
  });

  test("includes Accept header for SSE", () => {
    const headers = getMcpOAuthHeaders("sk-test");
    expect(headers.Accept).toBe("text/event-stream");
  });
});

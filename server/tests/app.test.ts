import { describe, expect, it } from "vitest";
import request from "supertest";
import { healthEnvelopeSchema } from "@nexora/contracts";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config/env.js";
import { createLogger } from "../src/core/logger/logger.js";

function buildApp() {
  const config = loadConfig({
    NODE_ENV: "test",
    CORS_ORIGINS: "http://localhost:3000,https://app.nexora.example",
    LOG_LEVEL: "silent",
  });
  const logger = createLogger({ level: "silent", pretty: false });
  return createApp({ config, logger });
}

describe("health endpoints", () => {
  it("GET /health returns a valid envelope with status ok", async () => {
    const response = await request(buildApp()).get("/health");

    expect(response.status).toBe(200);
    const parsed = healthEnvelopeSchema.parse(response.body);
    expect(parsed.data.status).toBe("ok");
    expect(parsed.data.service).toBe("nexora-api");
    expect(response.headers["x-request-id"]).toBe(parsed.meta.requestId);
  });

  it("GET /api/v1/health is served with the same contract", async () => {
    const response = await request(buildApp()).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(healthEnvelopeSchema.parse(response.body).data.status).toBe("ok");
  });
});

describe("request id", () => {
  it("reuses a valid incoming X-Request-Id", async () => {
    const response = await request(buildApp())
      .get("/health")
      .set("X-Request-Id", "client-req-0001");

    expect(response.headers["x-request-id"]).toBe("client-req-0001");
  });

  it("replaces an unsafe incoming X-Request-Id", async () => {
    const response = await request(buildApp()).get("/health").set("X-Request-Id", "bad id!");

    expect(response.headers["x-request-id"]).not.toBe("bad id!");
  });
});

describe("CORS", () => {
  it("allows a configured origin with credentials", async () => {
    const response = await request(buildApp())
      .get("/health")
      .set("Origin", "http://localhost:3000");

    expect(response.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("does not allow an unknown origin", async () => {
    const response = await request(buildApp()).get("/health").set("Origin", "https://evil.example");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

describe("error responses", () => {
  it("returns a structured NOT_FOUND error for unknown routes", async () => {
    const response = await request(buildApp()).get("/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
    expect(typeof response.body.meta.requestId).toBe("string");
  });

  it("returns VALIDATION_FAILED for malformed JSON", async () => {
    const response = await request(buildApp())
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send("{bad json");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_FAILED");
  });
});

import { describe, expect, it } from "vitest";
import { ConfigError, loadConfig } from "../src/config/env.js";

describe("loadConfig", () => {
  it("applies development defaults when no variables are set", () => {
    const config = loadConfig({});
    expect(config.nodeEnv).toBe("development");
    expect(config.port).toBe(4000);
    expect(config.corsOrigins).toEqual(["http://localhost:3000"]);
    expect(config.logLevel).toBe("info");
  });

  it("parses and trims a comma-separated CORS origin list", () => {
    const config = loadConfig({
      CORS_ORIGINS: " http://localhost:3000 , https://app.nexora.example ",
    });
    expect(config.corsOrigins).toEqual(["http://localhost:3000", "https://app.nexora.example"]);
  });

  it("rejects an invalid port and does not echo the value", () => {
    expect(() => loadConfig({ PORT: "not-a-port" })).toThrow(ConfigError);
    expect(() => loadConfig({ PORT: "not-a-port" })).toThrow(/PORT/);
    expect(() => loadConfig({ PORT: "not-a-port" })).not.toThrow(/not-a-port/);
  });

  it("rejects a CORS origin that is not a URL", () => {
    expect(() => loadConfig({ CORS_ORIGINS: "localhost:3000" })).toThrow(/CORS_ORIGINS/);
  });
});

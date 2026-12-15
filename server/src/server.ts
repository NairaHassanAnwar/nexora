import { config as loadDotenv } from "dotenv";
import { createApp } from "./app.js";
import { ConfigError, loadConfig, type AppConfig } from "./config/env.js";
import { createLogger } from "./core/logger/logger.js";

function main(): void {
  loadDotenv({ quiet: true });

  let config: AppConfig;
  try {
    config = loadConfig();
  } catch (error) {
    const message =
      error instanceof ConfigError
        ? error.message
        : "Unexpected error while reading configuration.";
    process.stderr.write(`${message}\n`);
    process.exit(1);
  }

  const logger = createLogger({
    level: config.logLevel,
    pretty: config.nodeEnv === "development",
  });

  const app = createApp({ config, logger });

  const server = app.listen(config.port, () => {
    logger.info({ port: config.port, env: config.nodeEnv }, "API listening");
  });

  const shutdown = (signal: NodeJS.Signals): void => {
    logger.info({ signal }, "shutting down");
    server.close((error) => {
      process.exit(error ? 1 : 0);
    });
    // Force exit if open connections do not close in time.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.on("unhandledRejection", (reason) => {
    logger.fatal({ err: reason }, "unhandled promise rejection");
    process.exit(1);
  });
}

main();

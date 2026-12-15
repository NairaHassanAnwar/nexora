import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import type { Logger } from "pino";
import type { AppConfig } from "./config/env.js";
import { requestId } from "./middleware/request-id.js";
import { requestLogger } from "./middleware/request-logger.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { createErrorHandler } from "./middleware/error-handler.js";
import { createHealthRouter } from "./modules/health/health.routes.js";

export type AppDependencies = {
  config: AppConfig;
  logger: Logger;
};

export function createApp({ config, logger }: AppDependencies): Express {
  const app = express();

  app.disable("x-powered-by");
  // Render places the API behind one proxy hop. Needed later for accurate client IPs in rate limits.
  app.set("trust proxy", 1);

  app.use(requestId);
  app.use(requestLogger(logger));

  app.use(
    helmet({
      // The web app (app.<domain>) and API (api.<domain>) are same-site, not same-origin.
      crossOriginResourcePolicy: { policy: "same-site" },
    }),
  );

  app.use(
    cors({
      origin: config.corsOrigins,
      credentials: true,
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-CSRF-Token", "X-Request-Id"],
      exposedHeaders: ["X-Request-Id"],
      maxAge: 600,
    }),
  );

  app.use(express.json({ limit: "100kb" }));

  const health = createHealthRouter({ service: "nexora-api", version: config.version });
  app.use("/health", health);
  app.use("/api/v1/health", health);

  app.use(notFoundHandler);
  app.use(createErrorHandler(logger));

  return app;
}

import { z } from "zod";

export const LOG_LEVELS = ["fatal", "error", "warn", "info", "debug", "trace", "silent"] as const;

const originSchema = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "each origin must start with http:// or https://",
  });

const corsOriginsSchema = z
  .string()
  .default("http://localhost:3000")
  .transform((value) =>
    value
      .split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
  )
  .pipe(z.array(originSchema).min(1));

const databaseUrlSchema = z
  .string()
  .refine((value) => /^postgres(ql)?:\/\//.test(value), {
    message: "must start with postgresql://",
  })
  .optional();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  APP_URL: z.string().url().default("http://localhost:3000"),
  CORS_ORIGINS: corsOriginsSchema,
  LOG_LEVEL: z.enum(LOG_LEVELS).default("info"),
  DATABASE_URL: databaseUrlSchema,
});

export type AppConfig = {
  nodeEnv: "development" | "test" | "production";
  port: number;
  appUrl: string;
  corsOrigins: string[];
  logLevel: (typeof LOG_LEVELS)[number];
  version: string;
  databaseUrl: string | undefined;
};

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

/**
 * Validates raw environment values. Error messages list variable names only,
 * never the values, so secrets cannot leak through startup output.
 */
export function loadConfig(source: Record<string, string | undefined> = process.env): AppConfig {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`,
    );
    throw new ConfigError(`Invalid environment configuration:\n  - ${problems.join("\n  - ")}`);
  }

  const env = result.data;
  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    appUrl: env.APP_URL,
    corsOrigins: env.CORS_ORIGINS,
    logLevel: env.LOG_LEVEL,
    version: source.npm_package_version ?? "0.0.0",
    databaseUrl: env.DATABASE_URL,
  };
}

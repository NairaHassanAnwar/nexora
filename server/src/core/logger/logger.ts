import pino, { type Logger } from "pino";

export type CreateLoggerOptions = {
  level: string;
  pretty: boolean;
};

export function createLogger({ level, pretty }: CreateLoggerOptions): Logger {
  return pino({
    level,
    base: { service: "nexora-api" },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: [
        "req.headers.cookie",
        "req.headers.authorization",
        "*.password",
        "*.token",
        "*.email",
      ],
      censor: "[REDACTED]",
    },
    ...(pretty
      ? {
          transport: {
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "SYS:HH:MM:ss",
              ignore: "pid,hostname,service",
            },
          },
        }
      : {}),
  });
}

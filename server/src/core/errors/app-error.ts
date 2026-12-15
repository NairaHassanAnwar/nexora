export const ERROR_CODES = [
  "VALIDATION_FAILED",
  "NOT_FOUND",
  "PAYLOAD_TOO_LARGE",
  "INTERNAL_ERROR",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

export type AppErrorInit = {
  status: number;
  code: ErrorCode;
  message: string;
  details?: unknown;
};

/** Expected, client-safe error. Anything else is treated as an internal error. */
export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details: unknown;

  constructor(init: AppErrorInit) {
    super(init.message);
    this.name = "AppError";
    this.status = init.status;
    this.code = init.code;
    this.details = init.details;
  }
}

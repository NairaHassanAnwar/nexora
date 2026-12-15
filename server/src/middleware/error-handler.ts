import type { Response, ErrorRequestHandler } from "express";
import type { Logger } from "pino";
import { AppError, type ErrorCode } from "../core/errors/app-error.js";
import { getRequestId } from "../core/http/envelope.js";

function errorType(err: unknown): string | undefined {
  if (typeof err === "object" && err !== null && "type" in err && typeof err.type === "string") {
    return err.type;
  }
  return undefined;
}

function sendError(
  res: Response,
  status: number,
  code: ErrorCode,
  message: string,
  requestId: string,
): void {
  res.status(status).json({ error: { code, message }, meta: { requestId } });
}

/**
 * Central error handler. Known errors are returned in the standard shape.
 * Unknown errors are logged in full but returned with a generic message only.
 */
export function createErrorHandler(logger: Logger): ErrorRequestHandler {
  return (err, _req, res, _next) => {
    const requestId = getRequestId(res);

    if (err instanceof AppError) {
      if (err.status >= 500) {
        logger.error({ err, requestId }, "application error");
      } else {
        logger.warn({ code: err.code, status: err.status, requestId }, "request rejected");
      }
      res.status(err.status).json({
        error: { code: err.code, message: err.message, details: err.details },
        meta: { requestId },
      });
      return;
    }

    const type = errorType(err);

    if (err instanceof SyntaxError && type === "entity.parse.failed") {
      sendError(res, 400, "VALIDATION_FAILED", "The request body is not valid JSON.", requestId);
      return;
    }

    if (type === "entity.too.large") {
      sendError(res, 413, "PAYLOAD_TOO_LARGE", "The request body is too large.", requestId);
      return;
    }

    logger.error({ err, requestId }, "unhandled error");
    sendError(res, 500, "INTERNAL_ERROR", "Something went wrong on our side.", requestId);
  };
}

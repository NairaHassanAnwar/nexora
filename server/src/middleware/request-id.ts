import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const SAFE_REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

/**
 * Reuses a caller-supplied X-Request-Id only if it has a safe shape.
 * Otherwise generates a new one. Used for log correlation, not as a security token.
 */
export function requestId(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header("x-request-id");
  const id = incoming && SAFE_REQUEST_ID.test(incoming) ? incoming : randomUUID();

  res.locals.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
}

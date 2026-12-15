import type { Response } from "express";

export function getRequestId(res: Response): string {
  const value: unknown = res.locals.requestId;
  return typeof value === "string" ? value : "unknown";
}

export function sendData<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ data, meta: { requestId: getRequestId(res) } });
}

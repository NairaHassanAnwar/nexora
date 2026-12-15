import type { NextFunction, Request, Response } from "express";
import { AppError } from "../core/errors/app-error.js";

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(
    new AppError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested resource was not found.",
    }),
  );
}

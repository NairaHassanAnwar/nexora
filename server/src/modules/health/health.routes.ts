import { Router } from "express";
import type { HealthResponse } from "@nexora/contracts";
import { sendData } from "../../core/http/envelope.js";

export type HealthRouteInfo = {
  service: string;
  version: string;
};

export function createHealthRouter(info: HealthRouteInfo): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    const body: HealthResponse = {
      status: "ok",
      service: info.service,
      version: info.version,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
    sendData(res, body);
  });

  return router;
}

import { z } from "zod";

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  service: z.string(),
  version: z.string(),
  uptimeSeconds: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const healthEnvelopeSchema = z.object({
  data: healthResponseSchema,
  meta: z.object({
    requestId: z.string(),
  }),
});

export type HealthEnvelope = z.infer<typeof healthEnvelopeSchema>;

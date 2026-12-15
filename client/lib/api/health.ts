import { healthEnvelopeSchema, type HealthResponse } from "@nexora/contracts";
import { env } from "@/lib/env";

export class ApiUnavailableError extends Error {}

export async function fetchApiHealth(signal?: AbortSignal): Promise<HealthResponse> {
  let response: Response;

  try {
    response = await fetch(`${env.NEXT_PUBLIC_API_URL}/health`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal,
    });
  } catch {
    throw new ApiUnavailableError(
      "The API could not be reached. Check that the server is running.",
    );
  }

  if (!response.ok) {
    throw new ApiUnavailableError(`The API responded with status ${response.status}.`);
  }

  const json: unknown = await response.json();
  return healthEnvelopeSchema.parse(json).data;
}

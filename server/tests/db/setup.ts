import { afterAll, beforeEach } from "vitest";
import { disconnect, resetDatabase } from "./helpers.js";

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await disconnect();
});

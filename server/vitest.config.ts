import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // Database tests need a running PostgreSQL and run separately (npm run test:db).
    exclude: ["tests/db/**", "node_modules/**", "dist/**"],
    clearMocks: true,
  },
});

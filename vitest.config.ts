import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/state/**/*.ts"],
      exclude: ["src/state/**/*.test.ts"],
      thresholds: { lines: 100, functions: 100, branches: 95 },
      reporter: ["text-summary", "json"],
    },
  },
});

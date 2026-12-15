import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: [
        "src/**/*.js",
        "services/**/*.js",
      ],
      exclude: [
        "**/*.test.js",
        "**/*.spec.js",
        "generated/**",
        "node_modules/**",
        "coverage/**",
      ],
    },
    fileParallelism: false,
  },
});
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["src/**/*.spec.ts"],
    // The plugin build compiles sources (including tests) into .medusa/server.
    // Only run the TypeScript sources, otherwise the CommonJS build output is
    // picked up and fails when it requires vitest.
    exclude: ["**/node_modules/**", "**/.medusa/**"],
  },
})

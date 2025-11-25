import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations",
  schema: "./worker/infrastructure/db/schema.ts",
  dialect: "sqlite",
});

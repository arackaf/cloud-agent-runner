import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  dbCredentials: {
    url: "postgresql://docker:docker@localhost:5432/cloud-agents",
  },
  out: "./src/drizzle",
  schema: "./src/drizzle/schema.ts",
});

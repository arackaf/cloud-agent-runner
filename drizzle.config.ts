import { defineConfig } from "drizzle-kit";

const connectionStringProd = process.env.POSTGRES;
const connectionStringLocal = process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE;
const connectionString = process.env.DRIZZLE_PROD ? connectionStringProd : connectionStringLocal;

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/drizzle/schema.ts",
  dbCredentials: {
    url: connectionString,
  },
  out: "./src/drizzle",
});

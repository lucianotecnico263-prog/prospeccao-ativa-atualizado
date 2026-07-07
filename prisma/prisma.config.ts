import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "./schema.prisma",
  migrations: {
    path: "./migrations",
  },
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

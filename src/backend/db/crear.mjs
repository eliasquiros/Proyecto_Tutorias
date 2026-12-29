// Crea todas las tablas en una base vacía: npm run db:crear
import { readFile } from "node:fs/promises";
import { Client } from "@neondatabase/serverless";

const base = new Client(process.env.DATABASE_URL);
await base.connect();
try {
  await base.query(await readFile(new URL("schema.sql", import.meta.url), "utf8"));
  console.log("Base de datos creada.");
} finally {
  await base.end();
}

import path from "node:path";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDb } from "./index";

const { db, client } = createDb();
await migrate(db, { migrationsFolder: path.resolve(import.meta.dirname, "../migrations") });
await client.end();
console.log("Migrations applied");

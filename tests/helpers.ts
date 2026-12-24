import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";

/** 마이그레이션을 마친 임시 로컬 DB */
export async function temporaryDb() {
  const dir = mkdtempSync(join(tmpdir(), "venue-test-"));
  const client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  const db = drizzle(client, { schema }) as unknown as Database;
  await migrate(db, { migrationsFolder: "./migrations" });
  return {
    db,
    close() {
      client.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

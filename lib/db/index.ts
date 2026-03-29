import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "node:url";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  libsqlClient?: ReturnType<typeof createClient>;
  schemaApplied?: boolean;
};

function isProductionBuild(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function getDatabaseUrl(): string {
  if (isProductionBuild()) {
    return "file::memory:?cache=shared";
  }
  const fromEnv = process.env.DATABASE_PATH;
  const file = fromEnv ?? path.join(process.cwd(), "local.db");
  const abs = path.isAbsolute(file) ? file : path.join(process.cwd(), file);
  const dir = path.dirname(abs);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return pathToFileURL(abs).href;
}

/** Remote DB (e.g. Turso free tier). Set in Vercel / Render env. */
function getTursoConfig(): { url: string; authToken?: string } | null {
  const url =
    process.env.TURSO_DATABASE_URL?.trim() ||
    process.env.LIBSQL_DATABASE_URL?.trim() ||
    "";
  if (!url) return null;
  const authToken =
    process.env.TURSO_AUTH_TOKEN?.trim() ||
    process.env.LIBSQL_AUTH_TOKEN?.trim();
  return { url, authToken: authToken || undefined };
}

function getClient() {
  if (!globalForDb.libsqlClient) {
    const remote = getTursoConfig();
    if (remote) {
      globalForDb.libsqlClient = createClient({
        url: remote.url,
        authToken: remote.authToken,
      });
    } else {
      globalForDb.libsqlClient = createClient({ url: getDatabaseUrl() });
    }
  }
  return globalForDb.libsqlClient;
}

async function applySchema(client: ReturnType<typeof createClient>) {
  if (globalForDb.schemaApplied) return;
  await client.execute("PRAGMA busy_timeout = 8000");
  const initPath = path.join(process.cwd(), "lib/db/init.sql");
  const sql = fs.readFileSync(initPath, "utf8");
  for (const raw of sql.split(";")) {
    const stmt = raw.trim();
    if (!stmt) continue;
    let attempt = 0;
    while (attempt < 5) {
      try {
        await client.execute(stmt);
        break;
      } catch (e) {
        const code = e && typeof e === "object" && "code" in e ? String((e as { code?: string }).code) : "";
        if (code === "SQLITE_BUSY" && attempt < 4) {
          attempt += 1;
          await new Promise((r) => setTimeout(r, 50 * attempt));
          continue;
        }
        throw e;
      }
    }
  }
  globalForDb.schemaApplied = true;
}

const client = getClient();
await applySchema(client);

export const db = drizzle(client, { schema });

export function runMigrations() {
  void applySchema(getClient());
}

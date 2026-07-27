import Database from "better-sqlite3";
import type { Comp } from "../types.js";

export interface CacheEntry {
  styleCode: string;
  comps: Comp[];
  fetchedAt: number;
}

export function openCache(dbPath: string) {
  const db = new Database(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS comps_cache (
      style_code TEXT PRIMARY KEY,
      comps_json TEXT NOT NULL,
      fetched_at INTEGER NOT NULL
    );
  `);

  return {
    get(styleCode: string, ttlHours: number): CacheEntry | null {
      const row = db
        .prepare("SELECT comps_json, fetched_at FROM comps_cache WHERE style_code = ?")
        .get(styleCode) as { comps_json: string; fetched_at: number } | undefined;

      if (!row) return null;
      const ageHours = (Date.now() - row.fetched_at) / (1000 * 60 * 60);
      if (ageHours > ttlHours) return null;

      return { styleCode, comps: JSON.parse(row.comps_json), fetchedAt: row.fetched_at };
    },

    set(styleCode: string, comps: Comp[]): void {
      db.prepare(
        `INSERT INTO comps_cache (style_code, comps_json, fetched_at)
         VALUES (?, ?, ?)
         ON CONFLICT(style_code) DO UPDATE SET comps_json = excluded.comps_json, fetched_at = excluded.fetched_at`
      ).run(styleCode, JSON.stringify(comps), Date.now());
    },

    close(): void {
      db.close();
    },
  };
}

export type Cache = ReturnType<typeof openCache>;

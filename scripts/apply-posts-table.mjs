// One-shot: create the posts table + RLS on Prolve's Supabase Postgres.
// Run: node --env-file=.env.production.local scripts/apply-posts-table.mjs
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.POSTGRES_URL;
if (!url) { console.error("POSTGRES_URL missing"); process.exit(1); }
const sql = readFileSync("supabase/posts.sql", "utf8");
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(sql);
const check = await client.query(
  "SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='public' AND table_name='posts'",
);
const rls = await client.query(
  "SELECT relrowsecurity FROM pg_class WHERE relname='posts'",
);
console.log("posts table exists:", check.rows[0].n === 1, "| RLS enabled:", rls.rows[0]?.relrowsecurity === true);
await client.end();

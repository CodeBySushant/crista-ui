/**
 * Integration test against a real Postgres. Skipped unless TEST_DATABASE_URL is set.
 * The database must already be migrated (pnpm db:migrate).
 */
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDb, plans, resources, resourceVersions, webhookEvents } from "./index";

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)("database schema", () => {
  let conn: ReturnType<typeof createDb>;
  let db: ReturnType<typeof createDb>["db"];
  beforeAll(() => {
    conn = createDb(url);
    db = conn.db;
  });
  afterAll(() => conn?.client.end());

  it("seeds configurable plans", async () => {
    const rows = await db.select().from(plans);
    expect(rows.map((r) => r.key).sort()).toEqual(["free", "pro", "team"]);
  });

  it("rejects updates to published resource versions", async () => {
    const slug = `test-${crypto.randomUUID().slice(0, 8)}`;
    const [res] = await db.insert(resources).values({ slug, type: "component", title: "T", access: "free" }).returning();
    const [ver] = await db
      .insert(resourceVersions)
      .values({ resourceId: res!.id, version: "1.0.0", checksum: "sha256-x", license: "MIT", manifest: {} })
      .returning();
    await expect(
      db.update(resourceVersions).set({ checksum: "sha256-y" }).where(eq(resourceVersions.id, ver!.id)),
    ).rejects.toThrow();
    await expect(
      db.insert(resourceVersions).values({ resourceId: res!.id, version: "1.0.0", checksum: "z", license: "MIT", manifest: {} }),
    ).rejects.toThrow();
  });

  it("deduplicates webhook events by provider + event id", async () => {
    const eventId = `evt_${crypto.randomUUID()}`;
    const insert = () =>
      db
        .insert(webhookEvents)
        .values({ provider: "stripe", eventId, type: "invoice.paid", payload: {} })
        .onConflictDoNothing()
        .returning();
    expect(await insert()).toHaveLength(1);
    expect(await insert()).toHaveLength(0);
  });
});

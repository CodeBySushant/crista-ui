import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { registryItemSchema, registrySchema, type RegistryItem } from "@crista/registry-schema";

const R_DIR = path.join(process.cwd(), "public/r");

/** Catalog index. Never contains source code. */
export async function getCatalog(kind: "ui" | "block" = "ui") {
  const index = registrySchema.parse(JSON.parse(await readFile(path.join(R_DIR, "registry.json"), "utf8")));
  return index.items.filter((i) => (kind === "block" ? i.type === "registry:block" : i.type === "registry:ui"));
}

/** Full free item including source; returns null for unknown or pro items. */
export async function getItem(slug: string): Promise<RegistryItem | null> {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return null;
  try {
    const item = registryItemSchema.parse(JSON.parse(await readFile(path.join(R_DIR, `${slug}.json`), "utf8")));
    return item.meta.access === "free" ? item : null;
  } catch {
    return null;
  }
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ui.cristaenterprises.com").replace(/\/+$/, "");

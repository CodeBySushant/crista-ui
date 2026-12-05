import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  computeIntegrity,
  registrySchema,
  REGISTRY_ITEM_SCHEMA_URL,
  type Registry,
  type RegistryItem,
} from "../../packages/registry-schema/src/index";

export const ROOT = path.resolve(import.meta.dirname, "../..");
export const SOURCE_DIR = path.join(ROOT, "registry/default");
export const MANIFEST = path.join(ROOT, "registry/registry.json");
export const LOCKFILE = path.join(ROOT, "registry/versions.lock.json");

export type Lock = Record<string, string>; // "name@version" -> item digest

export interface BuiltRegistry {
  index: Registry;
  items: RegistryItem[];
}

/** Load the source manifest, inline file contents, attach integrity, validate everything. */
export async function buildRegistry(): Promise<BuiltRegistry> {
  const raw = JSON.parse(await readFile(MANIFEST, "utf8"));
  const manifest = registrySchema.parse(raw);

  const names = new Set<string>();
  const items: RegistryItem[] = [];
  for (const item of manifest.items) {
    if (names.has(item.name)) throw new Error(`Duplicate registry item "${item.name}"`);
    names.add(item.name);

    const files = await Promise.all(
      (item.files ?? []).map(async (f) => {
        const abs = path.resolve(SOURCE_DIR, f.path);
        if (!abs.startsWith(SOURCE_DIR + path.sep)) throw new Error(`${item.name}: file escapes registry dir`);
        return { ...f, content: await readFile(abs, "utf8") };
      }),
    );
    // built in manifest order (not read-completion order) so the item digest is deterministic
    const integrity = Object.fromEntries(files.map((f) => [f.path, computeIntegrity(f.content)]));
    items.push({ $schema: REGISTRY_ITEM_SCHEMA_URL, ...item, files, meta: { ...item.meta, integrity } });
  }

  for (const item of items) {
    for (const dep of item.registryDependencies ?? []) {
      if (!/^https?:\/\//.test(dep) && !names.has(dep)) {
        throw new Error(`${item.name}: unknown registryDependency "${dep}"`);
      }
    }
  }

  const index: Registry = {
    ...manifest,
    // the index never carries source; pro items are listed but cannot be downloaded from here
    items: items.map((i) => ({ ...i, files: i.files?.map(({ content: _c, ...rest }) => rest) })),
  };
  return { index, items };
}

export function itemDigest(item: RegistryItem): string {
  return computeIntegrity(JSON.stringify(item));
}

/** Published versions are immutable: same name@version must keep the same digest. */
export function checkImmutability(items: RegistryItem[], lock: Lock): { lock: Lock; errors: string[] } {
  const next: Lock = { ...lock };
  const errors: string[] = [];
  for (const item of items) {
    const key = `${item.name}@${item.meta.version}`;
    const digest = itemDigest(item);
    if (lock[key] && lock[key] !== digest) {
      errors.push(`${key} changed after publication. Bump meta.version instead of editing a published version.`);
    }
    next[key] = lock[key] ?? digest;
  }
  return { lock: next, errors };
}

export async function readLock(): Promise<Lock> {
  try {
    return JSON.parse(await readFile(LOCKFILE, "utf8"));
  } catch {
    return {};
  }
}

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  computeIntegrity,
  registryItemSchema,
  registrySchema,
  type Registry,
  type RegistryItem,
} from "@crista/registry-schema";
import { CliError } from "./errors";

const TIMEOUT_MS = 15_000;

async function fetchJson(url: string): Promise<unknown> {
  if (url.startsWith("file://")) {
    try {
      return JSON.parse(await readFile(fileURLToPath(url), "utf8"));
    } catch {
      throw new CliError(`Not found in registry: ${url}`);
    }
  }
  let res: Response;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { accept: "application/json" } });
  } catch (err) {
    throw new CliError(
      `Could not reach the registry at ${url}`,
      `Check your connection, or point to another registry with --registry or CRISTA_REGISTRY_URL. (${(err as Error).message})`,
    );
  }
  if (res.status === 404) throw new CliError(`Not found in registry: ${url}`);
  if (res.status === 401 || res.status === 403) {
    throw new CliError("This resource requires a Crista UI Pro account.", "Premium installation from the CLI is not available yet in this version.");
  }
  if (!res.ok) throw new CliError(`Registry returned HTTP ${res.status} for ${url}`);
  try {
    return await res.json();
  } catch {
    throw new CliError(`Registry returned invalid JSON for ${url}`);
  }
}

/** Throws if any file's content doesn't match the integrity declared in meta. */
export function verifyIntegrity(item: RegistryItem): void {
  const declared = item.meta.integrity ?? {};
  for (const file of item.files ?? []) {
    if (file.content === undefined) throw new CliError(`${item.name}: registry item is missing file content for ${file.path}`);
    const expected = declared[file.path];
    if (!expected) throw new CliError(`${item.name}: no checksum published for ${file.path}; refusing to install.`);
    const actual = computeIntegrity(file.content);
    if (actual !== expected) {
      throw new CliError(`Checksum mismatch for ${item.name}/${file.path}`, `expected ${expected}, got ${actual}. The download may be corrupted or tampered with.`);
    }
  }
}

export async function fetchItem(registryUrl: string, name: string): Promise<RegistryItem> {
  if (!/^[a-z0-9][a-z0-9-]*(@\d+\.\d+\.\d+)?$/.test(name)) {
    throw new CliError(`Invalid component name "${name}".`, "Names are lowercase kebab-case, optionally with @version.");
  }
  const raw = await fetchJson(`${registryUrl}/${name}.json`);
  const parsed = registryItemSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CliError(`Registry item "${name}" failed validation: ${parsed.error.issues[0]?.message ?? "unknown error"}`);
  }
  if (parsed.data.meta.access !== "free") {
    throw new CliError(`"${name}" is a Pro resource.`, "Premium installation from the CLI is not available yet in this version.");
  }
  verifyIntegrity(parsed.data);
  return parsed.data;
}

export async function fetchIndex(registryUrl: string): Promise<Registry> {
  const parsed = registrySchema.safeParse(await fetchJson(`${registryUrl}/registry.json`));
  if (!parsed.success) throw new CliError("Registry index failed validation.");
  return parsed.data;
}

/**
 * Resolve requested items plus their registryDependencies.
 * Returns dependencies before dependents, each item once. Detects cycles.
 */
export async function resolveTree(
  names: string[],
  fetcher: (name: string) => Promise<RegistryItem>,
): Promise<RegistryItem[]> {
  const done = new Map<string, RegistryItem>();
  const visiting = new Set<string>();
  const order: RegistryItem[] = [];

  async function visit(name: string, trail: string[]) {
    if (done.has(name)) return;
    if (visiting.has(name)) throw new CliError(`Circular registry dependency: ${[...trail, name].join(" -> ")}`);
    visiting.add(name);
    const item = await fetcher(name);
    for (const dep of item.registryDependencies ?? []) {
      if (/^https?:\/\//.test(dep)) throw new CliError(`${name}: external registry dependencies are not supported yet (${dep}).`);
      await visit(dep, [...trail, name]);
    }
    visiting.delete(name);
    done.set(name, item);
    order.push(item);
  }

  for (const n of names) await visit(n, []);
  return order;
}

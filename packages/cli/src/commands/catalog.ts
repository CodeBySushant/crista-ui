import path from "node:path";
import pc from "picocolors";
import type { Registry } from "@crista/registry-schema";
import { readConfig, resolveRegistryUrl } from "../utils/config";
import { CliError } from "../utils/errors";
import { fetchIndex } from "../utils/registry";

interface CatalogOptions {
  cwd: string;
  registry?: string;
  json?: boolean;
}

async function loadIndex(opts: CatalogOptions): Promise<Registry> {
  const config = await readConfig(path.resolve(opts.cwd)).catch(() => null);
  return fetchIndex(resolveRegistryUrl(opts.registry, config));
}

function printItems(items: Registry["items"], json?: boolean) {
  if (json) return console.log(JSON.stringify(items.map(({ name, type, title, description, meta }) => ({ name, type, title, description, ...meta })), null, 2));
  const width = Math.max(...items.map((i) => i.name.length), 4);
  for (const i of items) {
    const tag = i.meta.access === "pro" ? pc.magenta("pro ") : pc.green("free");
    console.log(`${pc.bold(i.name.padEnd(width))}  ${tag}  ${pc.dim(i.description ?? "")}`);
  }
}

export async function runList(opts: CatalogOptions) {
  const index = await loadIndex(opts);
  printItems(index.items.filter((i) => i.type !== "registry:style"), opts.json);
}

export async function runSearch(query: string, opts: CatalogOptions) {
  const q = query.toLowerCase();
  const index = await loadIndex(opts);
  const hits = index.items.filter((i) =>
    [i.name, i.title, i.description, ...(i.categories ?? [])].some((f) => f?.toLowerCase().includes(q)),
  );
  if (!hits.length && !opts.json) return console.log(pc.dim(`No resources match "${query}".`));
  printItems(hits, opts.json);
}

export async function runInfo(name: string, opts: CatalogOptions) {
  const index = await loadIndex(opts);
  const item = index.items.find((i) => i.name === name);
  if (!item) throw new CliError(`"${name}" was not found in the registry.`, "Try `crista-ui search <query>`.");
  if (opts.json) return console.log(JSON.stringify(item, null, 2));
  const row = (k: string, v?: string) => v && console.log(`${pc.dim(k.padEnd(14))}${v}`);
  console.log(pc.bold(item.title ?? item.name));
  if (item.description) console.log(item.description + "\n");
  row("Name", item.name);
  row("Version", item.meta.version);
  row("Access", item.meta.access);
  row("License", item.meta.license);
  row("Type", item.type);
  row("Dependencies", item.dependencies?.join(", "));
  row("Requires", item.registryDependencies?.join(", "));
  row("Files", item.files?.map((f) => f.path).join(", "));
  row("Install", `npx crista-ui@latest add ${item.name}`);
}

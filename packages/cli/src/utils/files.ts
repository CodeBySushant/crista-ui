import { existsSync } from "node:fs";
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import type { RegistryItemFile } from "@crista/registry-schema";
import type { Config } from "./config";
import { CliError } from "./errors";

/** Map an alias like "@/components/ui" to a project-relative dir like "src/components/ui". */
export function aliasToDir(alias: string, config: Config): string {
  const { prefix, dir } = config.aliasRoot;
  if (alias !== prefix && !alias.startsWith(prefix + "/")) {
    throw new CliError(`Alias "${alias}" does not start with the project alias prefix "${prefix}".`);
  }
  return path.posix.join(dir, alias.slice(prefix.length));
}

/** Decide where a registry file lands, relative to the project root. */
export function resolveTarget(file: RegistryItemFile, config: Config): string {
  if (file.target) {
    return file.target.startsWith("~/") ? file.target.slice(2) : file.target;
  }
  // blocks keep their folder structure, e.g. blocks/dashboard-01/sidebar.tsx
  // -> <components>/blocks/dashboard-01/sidebar.tsx
  if (file.type === "registry:block") {
    return path.posix.join(aliasToDir(config.aliases.components, config), file.path);
  }
  const base = path.posix.basename(file.path);
  const dirFor: Record<string, string> = {
    "registry:ui": config.aliases.ui,
    "registry:lib": config.aliases.lib,
    "registry:hook": config.aliases.hooks,
    "registry:component": config.aliases.components,
  };
  const alias = dirFor[file.type];
  if (!alias) throw new CliError(`Files of type ${file.type} need an explicit target.`);
  return path.posix.join(aliasToDir(alias, config), base);
}

/**
 * Resolve to an absolute path and guarantee it stays inside the project,
 * including through symlinked parent directories.
 */
export async function safeJoin(root: string, rel: string): Promise<string> {
  const realRoot = await realpath(root);
  const abs = path.resolve(realRoot, rel);
  if (abs !== realRoot && !abs.startsWith(realRoot + path.sep)) {
    throw new CliError(`Refusing to write outside the project: ${rel}`);
  }
  // check the deepest existing ancestor for symlink escapes
  let probe = path.dirname(abs);
  while (!existsSync(probe)) probe = path.dirname(probe);
  const realProbe = await realpath(probe);
  if (realProbe !== realRoot && !realProbe.startsWith(realRoot + path.sep)) {
    throw new CliError(`Refusing to write through a symlink that leaves the project: ${rel}`);
  }
  return abs;
}

/** Rewrite registry-internal "@/..." imports to the project's configured aliases. */
export function transformImports(source: string, config: Config): string {
  const a = config.aliases;
  return source.replace(/(from\s+|import\s*\(\s*|import\s+)(["'])@\/([^"']+)\2/g, (_m, lead: string, q: string, spec: string) => {
    let mapped: string;
    if (spec === "lib/utils") mapped = a.utils;
    else if (spec.startsWith("components/ui/")) mapped = `${a.ui}/${spec.slice("components/ui/".length)}`;
    else if (spec.startsWith("components/")) mapped = `${a.components}/${spec.slice("components/".length)}`;
    else if (spec.startsWith("lib/")) mapped = `${a.lib}/${spec.slice("lib/".length)}`;
    else if (spec.startsWith("hooks/")) mapped = `${a.hooks}/${spec.slice("hooks/".length)}`;
    else mapped = `${config.aliasRoot.prefix}/${spec}`;
    return `${lead}${q}${mapped}${q}`;
  });
}

export type ConflictChoice = "overwrite" | "skip";
export type ConflictResolver = (relPath: string, current: string, incoming: string) => Promise<ConflictChoice>;

export interface WriteResult {
  path: string;
  status: "created" | "overwritten" | "skipped" | "unchanged";
}

export async function writeFileSafely(
  root: string,
  rel: string,
  content: string,
  resolveConflict: ConflictResolver,
): Promise<WriteResult> {
  const abs = await safeJoin(root, rel);
  if (existsSync(abs)) {
    const current = await readFile(abs, "utf8");
    if (current === content) return { path: rel, status: "unchanged" };
    const choice = await resolveConflict(rel, current, content);
    if (choice === "skip") return { path: rel, status: "skipped" };
    await writeFile(abs, content);
    return { path: rel, status: "overwritten" };
  }
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, content, { flag: "wx" });
  return { path: rel, status: "created" };
}

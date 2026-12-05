import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseJsonc } from "./jsonc";

export type Framework = "next-app" | "next-pages" | "vite" | "react";
export type PackageManager = "pnpm" | "yarn" | "bun" | "npm";

export interface ProjectInfo {
  cwd: string;
  framework: Framework | null;
  hasReact: boolean;
  typescript: boolean;
  tsconfigPath: string | null;
  srcDir: boolean;
  packageManager: PackageManager;
  tailwindVersion: string | null;
  tailwindMajor: number | null;
  cssFile: string | null;
  /** import alias prefix mapped to a directory relative to cwd, e.g. { "@": "src" } */
  aliasPrefix: string | null;
  aliasDir: string | null;
  dependencies: Record<string, string>;
}

interface PackageJson {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

interface TsConfig {
  extends?: string;
  references?: { path: string }[];
  compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
}

export async function readPackageJson(cwd: string): Promise<PackageJson | null> {
  try {
    return JSON.parse(await readFile(path.join(cwd, "package.json"), "utf8")) as PackageJson;
  } catch {
    return null;
  }
}

export function detectPackageManager(cwd: string, userAgent = process.env.npm_config_user_agent ?? ""): PackageManager {
  // walk up so monorepo children inherit the root lockfile
  let dir = cwd;
  for (;;) {
    if (existsSync(path.join(dir, "pnpm-lock.yaml"))) return "pnpm";
    if (existsSync(path.join(dir, "yarn.lock"))) return "yarn";
    if (existsSync(path.join(dir, "bun.lockb")) || existsSync(path.join(dir, "bun.lock"))) return "bun";
    if (existsSync(path.join(dir, "package-lock.json"))) return "npm";
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  if (userAgent.startsWith("pnpm")) return "pnpm";
  if (userAgent.startsWith("yarn")) return "yarn";
  if (userAgent.startsWith("bun")) return "bun";
  return "npm";
}

const CSS_CANDIDATES = [
  "app/globals.css",
  "src/app/globals.css",
  "styles/globals.css",
  "src/styles/globals.css",
  "src/index.css",
  "src/App.css",
  "index.css",
  "src/globals.css",
];

async function findTailwindCss(cwd: string): Promise<string | null> {
  for (const rel of CSS_CANDIDATES) {
    const abs = path.join(cwd, rel);
    if (!existsSync(abs)) continue;
    const css = await readFile(abs, "utf8");
    if (/@import\s+["']tailwindcss["']/.test(css)) return rel;
  }
  return null;
}

async function readTsconfig(file: string): Promise<TsConfig | null> {
  try {
    return parseJsonc<TsConfig>(await readFile(file, "utf8"));
  } catch {
    return null;
  }
}

/** Finds a "<prefix>/*" path mapping, following Vite-style project references. */
export async function resolveAlias(cwd: string, tsconfigPath: string): Promise<{ prefix: string; dir: string } | null> {
  const seen = new Set<string>();
  const queue = [tsconfigPath];
  while (queue.length) {
    const file = queue.shift()!;
    if (seen.has(file)) continue;
    seen.add(file);
    const cfg = await readTsconfig(file);
    if (!cfg) continue;
    const paths = cfg.compilerOptions?.paths ?? {};
    const baseUrl = cfg.compilerOptions?.baseUrl ?? ".";
    for (const [key, targets] of Object.entries(paths)) {
      const m = /^(.+)\/\*$/.exec(key);
      const target = targets[0];
      if (!m || !target?.endsWith("/*")) continue;
      const abs = path.resolve(path.dirname(file), baseUrl, target.slice(0, -2));
      const dir = path.relative(cwd, abs).split(path.sep).join("/") || ".";
      return { prefix: m[1]!, dir };
    }
    for (const ref of cfg.references ?? []) {
      const refPath = path.resolve(path.dirname(file), ref.path);
      queue.push(refPath.endsWith(".json") ? refPath : path.join(refPath, "tsconfig.json"));
    }
  }
  return null;
}

export async function detectProject(cwd: string): Promise<ProjectInfo | null> {
  const pkg = await readPackageJson(cwd);
  if (!pkg) return null;
  const dependencies = { ...pkg.devDependencies, ...pkg.dependencies };

  const hasReact = "react" in dependencies;
  let framework: Framework | null = null;
  if ("next" in dependencies) {
    framework =
      existsSync(path.join(cwd, "app")) || existsSync(path.join(cwd, "src/app")) ? "next-app" : "next-pages";
  } else if ("vite" in dependencies && hasReact) framework = "vite";
  else if (hasReact) framework = "react";

  const tsconfigFile = path.join(cwd, "tsconfig.json");
  const typescript = existsSync(tsconfigFile);
  const alias = typescript ? await resolveAlias(cwd, tsconfigFile) : null;

  const tailwindVersion = dependencies["tailwindcss"] ?? null;
  const majorMatch = tailwindVersion ? /(\d+)/.exec(tailwindVersion) : null;

  return {
    cwd,
    framework,
    hasReact,
    typescript,
    tsconfigPath: typescript ? tsconfigFile : null,
    srcDir: existsSync(path.join(cwd, "src")),
    packageManager: detectPackageManager(cwd),
    tailwindVersion,
    tailwindMajor: majorMatch ? Number(majorMatch[1]) : null,
    cssFile: await findTailwindCss(cwd),
    aliasPrefix: alias?.prefix ?? null,
    aliasDir: alias?.dir ?? null,
    dependencies,
  };
}

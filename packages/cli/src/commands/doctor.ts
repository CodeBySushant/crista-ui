import path from "node:path";
import pc from "picocolors";
import { CONFIG_FILE, readConfig, resolveRegistryUrl } from "../utils/config";
import { detectProject } from "../utils/project";
import { fetchIndex } from "../utils/registry";

/** Reports project readiness. Exits non-zero if anything blocks installation. */
export async function runDoctor(opts: { cwd: string; registry?: string }) {
  const cwd = path.resolve(opts.cwd);
  const project = await detectProject(cwd);
  let failed = false;
  const check = (ok: boolean, label: string, detail = "", warnOnly = false) => {
    if (!ok && !warnOnly) failed = true;
    const mark = ok ? pc.green("✔") : warnOnly ? pc.yellow("!") : pc.red("✖");
    console.log(`${mark} ${label}${detail ? pc.dim(`  ${detail}`) : ""}`);
  };

  const major = Number(process.versions.node.split(".")[0]);
  check(major >= 20, "Node.js >= 20", process.versions.node);
  check(!!project, "package.json", cwd);
  if (project) {
    check(project.hasReact, "React installed", project.dependencies["react"]);
    check(project.typescript, "TypeScript (tsconfig.json)");
    check((project.tailwindMajor ?? 0) >= 4, "Tailwind CSS v4", project.tailwindVersion ?? "not installed");
    check(!!project.cssFile, 'CSS with @import "tailwindcss"', project.cssFile ?? "");
    check(!!project.aliasPrefix, "Import alias", project.aliasPrefix ? `${project.aliasPrefix}/* -> ${project.aliasDir}/*` : "");
    console.log(pc.dim(`  framework: ${project.framework ?? "unknown"}, package manager: ${project.packageManager}`));
  }

  let config = null;
  try {
    config = await readConfig(cwd);
    check(!!config, CONFIG_FILE, config ? "valid" : "missing, run init", !config);
  } catch (err) {
    check(false, CONFIG_FILE, (err as Error).message);
  }

  const url = resolveRegistryUrl(opts.registry, config);
  try {
    const idx = await fetchIndex(url);
    check(true, "Registry reachable", `${url} (${idx.items.length} items)`);
  } catch {
    check(false, "Registry reachable", url);
  }
  if (failed) process.exitCode = 1;
}

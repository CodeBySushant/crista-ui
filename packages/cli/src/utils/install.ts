import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import * as p from "@clack/prompts";
import { createTwoFilesPatch } from "diff";
import pc from "picocolors";
import type { RegistryItem } from "@crista/registry-schema";
import type { Config } from "./config";
import { buildTokenCss, upsertTokens } from "./css";
import { installPackages, missingDependencies } from "./deps";
import { resolveTarget, transformImports, writeFileSafely, type ConflictResolver, type WriteResult } from "./files";
import type { ProjectInfo } from "./project";

export interface InstallOptions {
  overwrite?: boolean;
  /** never prompt (CI); conflicts are skipped unless overwrite is set */
  yes?: boolean;
  install?: boolean;
}

function colorDiff(patch: string): string {
  return patch
    .split("\n")
    .slice(2)
    .map((l) => (l.startsWith("+") ? pc.green(l) : l.startsWith("-") ? pc.red(l) : l.startsWith("@@") ? pc.cyan(l) : pc.dim(l)))
    .join("\n");
}

export function makeConflictResolver(opts: InstallOptions): ConflictResolver {
  return async (rel, current, incoming) => {
    if (opts.overwrite) return "overwrite";
    if (opts.yes || !process.stdin.isTTY) {
      p.log.warn(`${rel} already exists and differs; skipped. Re-run with --overwrite to replace it.`);
      return "skip";
    }
    for (;;) {
      const choice = await p.select({
        message: `${pc.bold(rel)} already exists and differs. What should happen?`,
        options: [
          { value: "skip", label: "Skip", hint: "keep your file" },
          { value: "overwrite", label: "Overwrite" },
          { value: "diff", label: "Show diff" },
        ],
        initialValue: "skip",
      });
      if (p.isCancel(choice)) return "skip";
      if (choice === "diff") {
        console.log(colorDiff(createTwoFilesPatch(rel, rel, current, incoming, "yours", "cristaui")));
        continue;
      }
      return choice as "skip" | "overwrite";
    }
  };
}

export interface InstallSummary {
  files: WriteResult[];
  dependencies: string[];
  devDependencies: string[];
  cssUpdated: false | "added" | "updated";
}

export async function installItems(
  items: RegistryItem[],
  project: ProjectInfo,
  config: Config,
  opts: InstallOptions,
): Promise<InstallSummary> {
  const resolveConflict = makeConflictResolver(opts);
  const files: WriteResult[] = [];

  for (const item of items) {
    for (const file of item.files ?? []) {
      const rel = resolveTarget(file, config);
      const content = transformImports(file.content ?? "", config);
      files.push(await writeFileSafely(project.cwd, rel, content, resolveConflict));
    }
  }

  let cssUpdated: InstallSummary["cssUpdated"] = false;
  for (const item of items) {
    if (!item.cssVars) continue;
    const cssPath = path.join(project.cwd, config.tailwind.css);
    if (!existsSync(cssPath)) {
      p.log.warn(`CSS file ${config.tailwind.css} not found; design tokens were not added.`);
      continue;
    }
    const update = upsertTokens(await readFile(cssPath, "utf8"), buildTokenCss(item.cssVars, item.css));
    if (update.status === "created") {
      await writeFile(cssPath, update.next);
      cssUpdated = "added";
    } else if (update.status === "changed") {
      const label = `${config.tailwind.css} (design tokens)`;
      if ((await resolveConflict(label, update.previousBlock, update.block)) === "overwrite") {
        await writeFile(cssPath, update.next);
        cssUpdated = "updated";
      }
    }
  }

  const deps = missingDependencies(items.flatMap((i) => i.dependencies ?? []), project.dependencies);
  const devDeps = missingDependencies(items.flatMap((i) => i.devDependencies ?? []), project.dependencies);
  if (opts.install !== false && (deps.length || devDeps.length)) {
    const s = p.spinner();
    s.start(`Installing ${[...deps, ...devDeps].join(", ")} with ${project.packageManager}`);
    try {
      await installPackages(project.packageManager, deps, project.cwd);
      await installPackages(project.packageManager, devDeps, project.cwd, true);
      s.stop("Dependencies installed");
    } catch (err) {
      s.error("Dependency installation failed");
      throw err;
    }
  }

  return { files, dependencies: deps, devDependencies: devDeps, cssUpdated };
}

export function printSummary(summary: InstallSummary, opts: InstallOptions) {
  const icon = { created: pc.green("+"), overwritten: pc.yellow("~"), skipped: pc.dim("-"), unchanged: pc.dim("=") };
  const lines = summary.files.map((f) => `${icon[f.status]} ${f.path} ${pc.dim(f.status)}`);
  if (summary.cssUpdated) lines.push(`${pc.green("+")} design tokens ${pc.dim(`${summary.cssUpdated} in CSS`)}`);
  const deps = [...summary.dependencies, ...summary.devDependencies];
  if (deps.length) {
    lines.push(
      opts.install === false
        ? `${pc.yellow("!")} install manually: ${deps.join(" ")}`
        : `${pc.green("+")} ${deps.join(", ")} ${pc.dim("installed")}`,
    );
  }
  p.note(lines.join("\n") || "Nothing to do.", "Summary");
}

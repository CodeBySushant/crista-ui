import path from "node:path";
import * as p from "@clack/prompts";
import pc from "picocolors";
import { CONFIG_FILE, defaultConfig, readConfig, resolveRegistryUrl, writeConfig, type Config } from "../utils/config";
import { CliError } from "../utils/errors";
import { installItems, printSummary, type InstallOptions } from "../utils/install";
import { detectProject, type ProjectInfo } from "../utils/project";
import { fetchItem, resolveTree } from "../utils/registry";

export interface InitOptions extends InstallOptions {
  cwd: string;
  registry?: string;
  force?: boolean;
}

const FRAMEWORK_LABEL = {
  "next-app": "Next.js (App Router)",
  "next-pages": "Next.js (Pages Router)",
  vite: "Vite + React",
  react: "React",
} as const;

export function preflight(project: ProjectInfo | null, cwd: string): asserts project is ProjectInfo {
  if (!project) throw new CliError(`No package.json found in ${cwd}.`, "Run this inside a React project.");
  if (!project.hasReact) throw new CliError("React was not found in package.json.", "Crista UI supports React 18+ projects (Next.js, Vite).");
  if (!project.typescript) {
    throw new CliError("No tsconfig.json found.", "This release installs TypeScript sources only. JavaScript output is planned.");
  }
  if (project.tailwindMajor === null) {
    throw new CliError("Tailwind CSS was not found.", "Install Tailwind CSS v4: https://tailwindcss.com/docs/installation");
  }
  if (project.tailwindMajor < 4) {
    throw new CliError(`Tailwind CSS ${project.tailwindVersion} detected; Crista UI requires v4.`, "See https://tailwindcss.com/docs/upgrade-guide");
  }
  if (!project.cssFile) {
    throw new CliError('Could not find a CSS file that contains @import "tailwindcss".', "Add it to your global stylesheet, then re-run init.");
  }
  if (!project.aliasPrefix || !project.aliasDir) {
    throw new CliError(
      'No import alias found in tsconfig.json (e.g. "paths": { "@/*": ["./src/*"] }).',
      "Add a paths alias so installed components can import each other.",
    );
  }
}

export async function runInit(opts: InitOptions) {
  p.intro(pc.bgBlack(pc.white(" crista-ui init ")));
  const cwd = path.resolve(opts.cwd);
  const project = await detectProject(cwd);
  preflight(project, cwd);

  p.log.info(
    [
      `Framework     ${pc.cyan(project.framework ? FRAMEWORK_LABEL[project.framework] : "unknown")}`,
      `Tailwind      ${pc.cyan(project.tailwindVersion ?? "")}`,
      `CSS           ${pc.cyan(project.cssFile!)}`,
      `Alias         ${pc.cyan(`${project.aliasPrefix}/* -> ${project.aliasDir}/*`)}`,
      `Package mgr   ${pc.cyan(project.packageManager)}`,
    ].join("\n"),
  );

  let config: Config | null = await readConfig(cwd);
  if (config && !opts.force) {
    p.log.info(`${CONFIG_FILE} already exists; keeping your configuration.`);
  } else {
    config = defaultConfig({ prefix: project.aliasPrefix!, dir: project.aliasDir!, css: project.cssFile! });
    if (opts.registry) config.registry = opts.registry;
    await writeConfig(cwd, config);
    p.log.success(`Wrote ${CONFIG_FILE}`);
  }

  const registryUrl = resolveRegistryUrl(opts.registry, config);
  const s = p.spinner();
  s.start(`Fetching base styles from ${registryUrl}`);
  let items;
  try {
    items = await resolveTree(["base"], (n) => fetchItem(registryUrl, n));
    s.stop("Fetched and verified base styles");
  } catch (err) {
    s.error("Fetch failed");
    throw err;
  }

  const summary = await installItems(items, project, config, opts);
  printSummary(summary, opts);
  p.outro(`Ready. Add a component: ${pc.cyan("npx crista-ui@latest add button")}`);
}

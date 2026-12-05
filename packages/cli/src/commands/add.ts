import path from "node:path";
import * as p from "@clack/prompts";
import pc from "picocolors";
import { CONFIG_FILE, readConfig, resolveRegistryUrl } from "../utils/config";
import { CliError } from "../utils/errors";
import { installItems, printSummary, type InstallOptions } from "../utils/install";
import { detectProject } from "../utils/project";
import { fetchItem, resolveTree } from "../utils/registry";

export interface AddOptions extends InstallOptions {
  cwd: string;
  registry?: string;
}

export async function runAdd(names: string[], opts: AddOptions) {
  if (!names.length) throw new CliError("Specify at least one component, e.g. crista-ui add button");
  p.intro(pc.bgBlack(pc.white(" crista-ui add ")));
  const cwd = path.resolve(opts.cwd);

  const config = await readConfig(cwd);
  if (!config) throw new CliError(`${CONFIG_FILE} not found.`, "Run `npx crista-ui@latest init` first.");
  const project = await detectProject(cwd);
  if (!project) throw new CliError(`No package.json found in ${cwd}.`);

  const registryUrl = resolveRegistryUrl(opts.registry, config);
  const s = p.spinner();
  s.start(`Resolving ${names.join(", ")}`);
  let items;
  try {
    items = await resolveTree([...new Set(names)], (n) => fetchItem(registryUrl, n));
    s.stop(`Resolved ${items.map((i) => `${i.name}@${i.meta.version}`).join(", ")} ${pc.dim("(checksums verified)")}`);
  } catch (err) {
    s.error("Resolution failed");
    throw err;
  }

  const summary = await installItems(items, project, config, opts);
  printSummary(summary, opts);
  const skipped = summary.files.filter((f) => f.status === "skipped").length;
  p.outro(skipped ? pc.yellow(`Done with ${skipped} file(s) skipped.`) : pc.green("Done."));
}

import { Command } from "commander";
import pc from "picocolors";
import { runAdd } from "./commands/add";
import { runInfo, runList, runSearch } from "./commands/catalog";
import { runDoctor } from "./commands/doctor";
import { runInit } from "./commands/init";
import { CliError } from "./utils/errors";

declare const __CLI_VERSION__: string;

const program = new Command()
  .name("crista-ui")
  .description("Add Crista UI components, blocks and templates to your project.")
  .version(__CLI_VERSION__, "-v, --version")
  .showHelpAfterError();

const cwdOpt = ["-c, --cwd <dir>", "project directory", process.cwd()] as const;
const regOpt = ["-r, --registry <url>", "registry base URL (or set CRISTA_REGISTRY_URL)"] as const;

program
  .command("init")
  .description("detect your project, write crista.json and install base styles")
  .option(...cwdOpt)
  .option(...regOpt)
  .option("-y, --yes", "skip prompts; conflicting files are skipped")
  .option("-f, --force", "rewrite crista.json even if it exists")
  .option("--overwrite", "overwrite existing files without asking")
  .option("--no-install", "do not install npm dependencies")
  .action((opts) => runInit(opts));

program
  .command("add")
  .description("add components to your project")
  .argument("<components...>", "component names, e.g. button card")
  .option(...cwdOpt)
  .option(...regOpt)
  .option("-y, --yes", "skip prompts; conflicting files are skipped")
  .option("--overwrite", "overwrite existing files without asking")
  .option("--no-install", "do not install npm dependencies")
  .action((names: string[], opts) => runAdd(names, opts));

program
  .command("list")
  .description("list available resources")
  .option(...cwdOpt)
  .option(...regOpt)
  .option("--json", "output JSON")
  .action((opts) => runList(opts));

program
  .command("search")
  .description("search the registry")
  .argument("<query>")
  .option(...cwdOpt)
  .option(...regOpt)
  .option("--json", "output JSON")
  .action((query: string, opts) => runSearch(query, opts));

program
  .command("info")
  .description("show details about a resource")
  .argument("<name>")
  .option(...cwdOpt)
  .option(...regOpt)
  .option("--json", "output JSON")
  .action((name: string, opts) => runInfo(name, opts));

program
  .command("doctor")
  .description("check that this project is ready for Crista UI")
  .option(...cwdOpt)
  .option(...regOpt)
  .action((opts) => runDoctor(opts));

program.parseAsync().catch((err: unknown) => {
  if (err instanceof CliError) {
    console.error(`${pc.red("✖")} ${err.message}`);
    if (err.hint) console.error(pc.dim(err.hint));
  } else {
    console.error(pc.red("Unexpected error:"), err);
  }
  process.exit(1);
});

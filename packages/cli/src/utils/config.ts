import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { CliError } from "./errors";

export const CONFIG_FILE = "crista.json";
export const DEFAULT_REGISTRY = "https://ui.cristaenterprises.com/r";
export const CONFIG_SCHEMA_URL = "https://ui.cristaenterprises.com/schema/crista.json";

const aliasSchema = z.string().min(1).regex(/^[^\s"'`]+$/, "Alias must not contain quotes or spaces");

export const configSchema = z.object({
  $schema: z.string().optional(),
  style: z.literal("default"),
  tsx: z.boolean(),
  tailwind: z.object({ css: z.string() }),
  aliases: z.object({
    components: aliasSchema,
    ui: aliasSchema,
    lib: aliasSchema,
    utils: aliasSchema,
    hooks: aliasSchema,
  }),
  /** alias prefix -> project directory, e.g. "@" -> "src" */
  aliasRoot: z.object({ prefix: z.string(), dir: z.string() }),
  registry: z.string().url().optional(),
});
export type Config = z.infer<typeof configSchema>;

export async function readConfig(cwd: string): Promise<Config | null> {
  const file = path.join(cwd, CONFIG_FILE);
  if (!existsSync(file)) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(file, "utf8"));
  } catch {
    throw new CliError(`${CONFIG_FILE} is not valid JSON.`);
  }
  const parsed = configSchema.safeParse(raw);
  if (!parsed.success) {
    throw new CliError(`${CONFIG_FILE} is invalid: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  }
  return parsed.data;
}

export async function writeConfig(cwd: string, config: Config) {
  await writeFile(path.join(cwd, CONFIG_FILE), JSON.stringify(config, null, 2) + "\n");
}

export function defaultConfig(opts: { prefix: string; dir: string; css: string }): Config {
  const p = opts.prefix;
  return {
    $schema: CONFIG_SCHEMA_URL,
    style: "default",
    tsx: true,
    tailwind: { css: opts.css },
    aliases: {
      components: `${p}/components`,
      ui: `${p}/components/ui`,
      lib: `${p}/lib`,
      utils: `${p}/lib/utils`,
      hooks: `${p}/hooks`,
    },
    aliasRoot: { prefix: p, dir: opts.dir },
  };
}

/** Registry precedence: --registry flag > CRISTA_REGISTRY_URL > crista.json > default. */
export function resolveRegistryUrl(flag?: string, config?: Config | null): string {
  return (flag ?? process.env.CRISTA_REGISTRY_URL ?? config?.registry ?? DEFAULT_REGISTRY).replace(/\/+$/, "");
}

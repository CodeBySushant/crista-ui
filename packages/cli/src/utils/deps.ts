import { spawn } from "node:child_process";
import type { PackageManager } from "./project";
import { CliError } from "./errors";

/** Strip a version range from a spec: "@radix-ui/react-slot@^1" -> "@radix-ui/react-slot" */
export function packageName(spec: string): string {
  const at = spec.indexOf("@", spec.startsWith("@") ? 1 : 0);
  return at === -1 ? spec : spec.slice(0, at);
}

export function missingDependencies(specs: string[], installed: Record<string, string>): string[] {
  const seen = new Set<string>();
  return specs.filter((s) => {
    const name = packageName(s);
    if (name in installed || seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}

export function installArgs(pm: PackageManager, specs: string[], dev: boolean): string[] {
  const verb = pm === "npm" ? "install" : "add";
  const devFlag = dev ? (pm === "npm" ? "--save-dev" : "-D") : [];
  return [verb, ...[devFlag].flat(), ...specs];
}

export function windowsCommandLine(pm: PackageManager, args: string[]): string {
  for (const a of args) {
    if (/["%&|<>\r\n]/.test(a)) throw new CliError(`Refusing unsafe install argument: ${a}`);
  }
  // The package manager name must stay unquoted: a quoted extension-less name
  // breaks %~dp0 inside npm.cmd/pnpm.cmd (MODULE_NOT_FOUND). It is a fixed enum.
  return [pm, ...args.map((a) => `"${a}"`)].join(" ");
}

export function installPackages(pm: PackageManager, specs: string[], cwd: string, dev = false): Promise<void> {
  if (!specs.length) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const args = installArgs(pm, specs, dev);
    const child =
      process.platform === "win32"
        ? // npm/pnpm are .cmd shims on Windows and need cmd.exe. Every argument is
          // quoted; specs are schema-validated to exclude quotes, %, &, |, < and >.
          spawn(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", `"${windowsCommandLine(pm, args)}"`], {
            cwd,
            stdio: ["ignore", "pipe", "pipe"],
            windowsVerbatimArguments: true,
          })
        : spawn(pm, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (err) => reject(new CliError(`Could not run ${pm}: ${err.message}`)));
    child.on("close", (code) =>
      code === 0
        ? resolve()
        : reject(new CliError(`${pm} failed to install ${specs.join(", ")}`, stderr.trim().split("\n").slice(-5).join("\n"))),
    );
  });
}

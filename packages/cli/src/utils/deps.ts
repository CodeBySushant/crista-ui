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

export function installPackages(pm: PackageManager, specs: string[], cwd: string, dev = false): Promise<void> {
  if (!specs.length) return Promise.resolve();
  return new Promise((resolve, reject) => {
    // args are passed as an array, never through a shell
    const child = spawn(pm, installArgs(pm, specs, dev), {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
      shell: process.platform === "win32",
    });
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

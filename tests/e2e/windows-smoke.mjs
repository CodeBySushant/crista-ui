// Cross-platform smoke test: runs the built CLI against a minimal React +
// Tailwind v4 project using a file:// registry, with real npm installs.
// Used on Windows CI, where npm/pnpm are .cmd shims.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve(import.meta.dirname, "../..");
const cli = path.join(root, "packages/cli/dist/index.js");
const registry = pathToFileURL(path.join(root, "apps/web/public/r")).href;
const dir = mkdtempSync(path.join(tmpdir(), "cristaui-smoke-"));

writeFileSync(
  path.join(dir, "package.json"),
  JSON.stringify({ name: "smoke", private: true, dependencies: { react: "^19.0.0" }, devDependencies: { tailwindcss: "^4.0.0" } }),
);
writeFileSync(path.join(dir, "package-lock.json"), "{}");
writeFileSync(path.join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }));
mkdirSync(path.join(dir, "src"));
writeFileSync(path.join(dir, "src/index.css"), '@import "tailwindcss";\n');

const run = (...args) => execFileSync(process.execPath, [cli, ...args, "--cwd", dir, "--registry", registry], { stdio: "inherit" });
run("init", "--yes");
run("add", "button", "dialog", "--yes");

const checks = {
  "button.tsx written": existsSync(path.join(dir, "src/components/ui/button.tsx")),
  "dialog.tsx written": existsSync(path.join(dir, "src/components/ui/dialog.tsx")),
  "tokens added": readFileSync(path.join(dir, "src/index.css"), "utf8").includes("cristaui:tokens:start"),
  "clsx installed": existsSync(path.join(dir, "node_modules/clsx")),
  "radix dialog installed": existsSync(path.join(dir, "node_modules/@radix-ui/react-dialog")),
};
console.table(checks);
if (Object.values(checks).includes(false)) process.exit(1);
console.log("SMOKE OK");

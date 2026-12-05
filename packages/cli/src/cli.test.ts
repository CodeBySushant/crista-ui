import { mkdir, mkdtemp, readFile, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { computeIntegrity, type RegistryItem } from "@crista/registry-schema";
import { defaultConfig } from "./utils/config";
import { buildTokenCss, CSS_END, CSS_START, upsertTokens } from "./utils/css";
import { installArgs, missingDependencies, packageName, windowsCommandLine } from "./utils/deps";
import { resolveTarget, safeJoin, transformImports, writeFileSafely } from "./utils/files";
import { parseJsonc } from "./utils/jsonc";
import { detectProject } from "./utils/project";
import { resolveTree, verifyIntegrity } from "./utils/registry";

const tmp = () => mkdtemp(path.join(tmpdir(), "crista-"));
const config = defaultConfig({ prefix: "@", dir: "src", css: "src/index.css" });

function item(name: string, deps: string[] = [], content = "export {}"): RegistryItem {
  return {
    name,
    type: "registry:ui",
    registryDependencies: deps,
    files: [{ path: `ui/${name}.tsx`, type: "registry:ui", content }],
    meta: { version: "1.0.0", access: "free", license: "MIT", integrity: { [`ui/${name}.tsx`]: computeIntegrity(content) } },
  };
}

describe("project detection", () => {
  it("detects a Vite + TS + Tailwind v4 project with project references", async () => {
    const dir = await tmp();
    await writeFile(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { react: "^19" }, devDependencies: { vite: "^8", tailwindcss: "^4.3.5" } }),
    );
    await writeFile(path.join(dir, "pnpm-lock.yaml"), "");
    await writeFile(path.join(dir, "tsconfig.json"), `{ "files": [], "references": [{ "path": "./tsconfig.app.json" }], }`);
    await writeFile(
      path.join(dir, "tsconfig.app.json"),
      `{ /* comment */ "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } } // trailing\n}`,
    );
    await mkdir(path.join(dir, "src"));
    await writeFile(path.join(dir, "src/index.css"), '@import "tailwindcss";\n');

    const info = await detectProject(dir);
    expect(info).toMatchObject({
      framework: "vite",
      typescript: true,
      packageManager: "pnpm",
      tailwindMajor: 4,
      cssFile: "src/index.css",
      aliasPrefix: "@",
      aliasDir: "src",
    });
  });

  it("detects Next.js App Router and Tailwind v3", async () => {
    const dir = await tmp();
    await writeFile(path.join(dir, "package.json"), JSON.stringify({ dependencies: { next: "16", react: "19", tailwindcss: "3.4.1" } }));
    await mkdir(path.join(dir, "app"));
    const info = await detectProject(dir);
    expect(info?.framework).toBe("next-app");
    expect(info?.tailwindMajor).toBe(3);
  });

  it("parses JSONC without breaking strings containing //", () => {
    expect(parseJsonc<{ u: string }>(`{"u": "https://x.y/*z*/", /* c */}`)).toEqual({ u: "https://x.y/*z*/" });
  });
});

describe("file targets and safety", () => {
  it("maps registry types to configured alias directories", () => {
    expect(resolveTarget({ path: "ui/button.tsx", type: "registry:ui" }, config)).toBe("src/components/ui/button.tsx");
    expect(resolveTarget({ path: "lib/utils.ts", type: "registry:lib" }, config)).toBe("src/lib/utils.ts");
    expect(resolveTarget({ path: "x.ts", type: "registry:file", target: "~/app/x.ts" }, config)).toBe("app/x.ts");
    expect(resolveTarget({ path: "blocks/dashboard-01/sidebar.tsx", type: "registry:block" }, config)).toBe(
      "src/components/blocks/dashboard-01/sidebar.tsx",
    );
  });

  it("rewrites imports to project aliases", () => {
    const custom = { ...config, aliases: { ...config.aliases, utils: "~/utils/cn", ui: "~/ui" }, aliasRoot: { prefix: "~", dir: "src" } };
    const out = transformImports(`import { cn } from "@/lib/utils";\nimport { Button } from '@/components/ui/button';`, custom);
    expect(out).toContain(`from "~/utils/cn"`);
    expect(out).toContain(`from '~/ui/button'`);
  });

  it("blocks traversal and symlink escapes", async () => {
    const dir = await tmp();
    const outside = await tmp();
    await expect(safeJoin(dir, "../evil.ts")).rejects.toThrow(/outside the project/);
    await symlink(outside, path.join(dir, "link"));
    await expect(safeJoin(dir, "link/evil.ts")).rejects.toThrow(/symlink/);
  });

  it("never overwrites without the resolver's consent", async () => {
    const dir = await tmp();
    await writeFile(path.join(dir, "a.ts"), "mine");
    const skip = await writeFileSafely(dir, "a.ts", "theirs", async () => "skip");
    expect(skip.status).toBe("skipped");
    expect(await readFile(path.join(dir, "a.ts"), "utf8")).toBe("mine");

    expect((await writeFileSafely(dir, "a.ts", "mine", async () => "overwrite")).status).toBe("unchanged");
    expect((await writeFileSafely(dir, "a.ts", "theirs", async () => "overwrite")).status).toBe("overwritten");
    expect((await writeFileSafely(dir, "new/b.ts", "x", async () => "skip")).status).toBe("created");
  });
});

describe("registry resolution", () => {
  it("verifies checksums and rejects tampered content", () => {
    const good = item("button");
    expect(() => verifyIntegrity(good)).not.toThrow();
    const bad = { ...good, files: [{ ...good.files![0]!, content: "export const pwned = 1" }] };
    expect(() => verifyIntegrity(bad)).toThrow(/Checksum mismatch/);
    expect(() => verifyIntegrity({ ...good, meta: { ...good.meta, integrity: {} } })).toThrow(/no checksum/);
  });

  it("orders dependencies first, dedupes, and detects cycles", async () => {
    const reg: Record<string, RegistryItem> = {
      base: item("base"),
      button: item("button", ["base"]),
      dialog: item("dialog", ["button", "base"]),
    };
    const order = await resolveTree(["dialog", "button"], async (n) => reg[n]!);
    expect(order.map((i) => i.name)).toEqual(["base", "button", "dialog"]);

    const cyc: Record<string, RegistryItem> = { a: item("a", ["b"]), b: item("b", ["a"]) };
    await expect(resolveTree(["a"], async (n) => cyc[n]!)).rejects.toThrow(/Circular/);
  });
});

describe("dependencies and css", () => {
  it("computes missing npm dependencies", () => {
    expect(packageName("@radix-ui/react-slot@^1.2.0")).toBe("@radix-ui/react-slot");
    expect(missingDependencies(["clsx", "cva@1", "cva", "react"], { react: "19" })).toEqual(["clsx", "cva@1"]);
    expect(installArgs("npm", ["a"], true)).toEqual(["install", "--save-dev", "a"]);
    expect(installArgs("pnpm", ["a"], false)).toEqual(["add", "a"]);
  });

  it("quotes Windows command lines and rejects shell metacharacters", () => {
    expect(windowsCommandLine("npm", ["install", "@radix-ui/react-slot@^1.2.0"])).toBe('npm "install" "@radix-ui/react-slot@^1.2.0"');
    expect(() => windowsCommandLine("npm", ["install", "a&calc"])).toThrow(/unsafe/);
    expect(() => windowsCommandLine("npm", ["install", "%PATH%"])).toThrow(/unsafe/);
  });

  it("adds tokens once, then updates only its own block", () => {
    const v1 = buildTokenCss({ light: { primary: "red" }, dark: { primary: "blue" }, theme: { radius: "0.5rem" } }, {
      "@keyframes spin": { to: { transform: "rotate(1turn)" } },
    });
    const user = '@import "tailwindcss";\n.mine { color: red }';
    const created = upsertTokens(user, v1);
    expect(created.status).toBe("created");
    const css = (created as { next: string }).next + "\n.after { color: blue }\n";
    expect(css).toContain(CSS_START);
    expect(css).toContain("--color-primary: var(--primary);");
    expect(css).toContain("@keyframes spin {\n  to {\n    transform: rotate(1turn);\n  }\n}");
    expect(upsertTokens(css, v1).status).toBe("unchanged");

    const v2 = v1.replace("red", "green");
    const changed = upsertTokens(css, v2);
    expect(changed.status).toBe("changed");
    const next = (changed as { next: string }).next;
    expect(next.startsWith(user)).toBe(true);
    expect(next).toContain(".after { color: blue }");
    expect(next).toContain("--primary: green;");
    expect(next.split(CSS_START).length).toBe(2);
    expect(next.indexOf(CSS_END)).toBeGreaterThan(next.indexOf(CSS_START));
  });

  it("replaces a v0.1 token block that had no end marker", () => {
    const legacy = '@import "tailwindcss";\n\n/* cristaui:tokens */\n:root {\n  --primary: red;\n}\n\n@layer base {\n  * {\n    @apply border-border outline-ring/50;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}\n.mine { color: red }\n';
    const block = buildTokenCss({ light: { primary: "green" } });
    const res = upsertTokens(legacy, block);
    expect(res.status).toBe("changed");
    const next = (res as { next: string }).next;
    expect(next).not.toContain("/* cristaui:tokens */");
    expect(next).not.toContain("--primary: red");
    expect(next).toContain(".mine { color: red }");
    expect(next.startsWith('@import "tailwindcss";')).toBe(true);
  });
});

import type { Metadata } from "next";
import { CodeBlock } from "@/components/command";

export const metadata: Metadata = { title: "CLI" };

const commands = [
  ["init", "Detect the project, write crista.json, install base styles and tokens."],
  ["add <names...>", "Install components and their registry and npm dependencies."],
  ["list", "List available resources."],
  ["search <query>", "Search by name, description or category."],
  ["info <name>", "Show version, license, dependencies and files."],
  ["doctor", "Check Node, React, TypeScript, Tailwind v4, alias, config and registry."],
];

export default function CliDocs() {
  return (
    <>
      <h1>CLI</h1>
      <p>
        Run with <code>npx crista-ui@latest &lt;command&gt;</code>. Use <code>--help</code> on any command for every option.
      </p>
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <tbody>
            {commands.map(([cmd, desc]) => (
              <tr key={cmd} className="border-b border-border last:border-0">
                <td className="px-4 py-2 font-mono whitespace-nowrap">{cmd}</td>
                <td className="px-4 py-2 text-muted-foreground">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Safety</h2>
      <ul>
        <li>Every file is checked against a published SHA-256 checksum before anything is written.</li>
        <li>Paths are validated, and writes outside the project (including through symlinks) are refused.</li>
        <li>Changed files are never overwritten silently: you choose to skip, overwrite or view a diff. In CI (--yes), conflicts are skipped.</li>
        <li>Your crista.json and existing CSS are preserved.</li>
      </ul>

      <h2>Options</h2>
      <CodeBlock
        filename="terminal"
        code={`--cwd <dir>        run against another directory
--registry <url>   use another registry (or CRISTA_REGISTRY_URL)
--yes              no prompts; conflicting files are skipped
--overwrite        replace changed files without asking
--no-install       print npm dependencies instead of installing`}
      />

      <h2>Coming next</h2>
      <p>login, logout, license, update and remove ship with Pro registry access. They are not in v0.1.</p>
    </>
  );
}

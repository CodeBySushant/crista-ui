import type { RegistryItem } from "@crista/registry-schema";

export const CSS_START = "/* cristaui:tokens:start */";
export const CSS_END = "/* cristaui:tokens:end */";

type CssVars = NonNullable<RegistryItem["cssVars"]>;
type CssRules = NonNullable<RegistryItem["css"]>;

/** Serialize shadcn-style nested CSS objects: { "@keyframes x": { from: { opacity: "0" } } } */
function serializeRules(rules: Record<string, unknown>, depth = 0): string {
  const pad = "  ".repeat(depth);
  return Object.entries(rules)
    .map(([key, value]) =>
      value !== null && typeof value === "object"
        ? `${pad}${key} {\n${serializeRules(value as Record<string, unknown>, depth + 1)}\n${pad}}`
        : `${pad}${key}: ${String(value)};`,
    )
    .join("\n");
}

/** Tailwind v4 token block: CSS variables, @theme inline mapping, keyframes and base layer. */
export function buildTokenCss(cssVars: CssVars, css?: CssRules): string {
  const decl = (vars: Record<string, string> | undefined) =>
    Object.entries(vars ?? {})
      .map(([k, v]) => `  --${k}: ${v};`)
      .join("\n");

  const colorNames = Object.keys(cssVars.light ?? {});
  const themeLines = [
    ...colorNames.map((k) => `  --color-${k}: var(--${k});`),
    ...Object.entries(cssVars.theme ?? {}).map(([k, v]) => `  --${k}: ${v};`),
  ];
  if (cssVars.theme?.radius) {
    themeLines.push(
      "  --radius-sm: calc(var(--radius) - 4px);",
      "  --radius-md: calc(var(--radius) - 2px);",
      "  --radius-lg: var(--radius);",
      "  --radius-xl: calc(var(--radius) + 4px);",
    );
  }

  return [
    CSS_START,
    "@custom-variant dark (&:is(.dark *));",
    "",
    `:root {\n${decl(cssVars.light)}\n}`,
    "",
    `.dark {\n${decl(cssVars.dark)}\n}`,
    "",
    `@theme inline {\n${themeLines.join("\n")}\n}`,
    ...(css ? ["", serializeRules(css)] : []),
    "",
    "@layer base {\n  * {\n    @apply border-border outline-ring/50;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}",
    CSS_END,
    "",
  ].join("\n");
}

/** v0.1 wrote a start marker only; its block ended with this exact base layer. */
const LEGACY_START = "/* cristaui:tokens */";
const LEGACY_TAIL = "  body {\n    @apply bg-background text-foreground;\n  }\n}";

function findLegacyBlock(css: string): [number, number] | null {
  const start = css.indexOf(LEGACY_START);
  if (start === -1) return null;
  const tail = css.indexOf(LEGACY_TAIL, start);
  return tail === -1 ? null : [start, tail + LEGACY_TAIL.length];
}

export type TokenUpdate =
  | { status: "unchanged" }
  | { status: "created"; next: string }
  | { status: "changed"; next: string; previousBlock: string; block: string };

/**
 * Insert or update the Crista token block. Only text between our own markers
 * is ever replaced; everything else in the user's stylesheet is preserved.
 */
export function upsertTokens(existing: string, block: string): TokenUpdate {
  let start = existing.indexOf(CSS_START);
  const end = existing.indexOf(CSS_END);
  let afterEnd = end + CSS_END.length;
  if (start === -1 || end === -1 || end < start) {
    const legacy = findLegacyBlock(existing);
    if (!legacy) return { status: "created", next: existing.replace(/\s*$/, "\n\n") + block };
    [start, afterEnd] = legacy;
  }
  const previousBlock = existing.slice(start, afterEnd) + "\n";
  if (previousBlock === block) return { status: "unchanged" };
  const next = existing.slice(0, start) + block + existing.slice(afterEnd).replace(/^\n/, "");
  return { status: "changed", next, previousBlock, block };
}

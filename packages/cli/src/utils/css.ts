import type { RegistryItem } from "@crista/registry-schema";

export const CSS_MARKER = "/* crista-ui:tokens */";

/**
 * Builds the Tailwind v4 token block (CSS variables + @theme inline mapping).
 * Appended once; existing user CSS is never rewritten.
 */
export function buildTokenCss(cssVars: NonNullable<RegistryItem["cssVars"]>): string {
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
    CSS_MARKER,
    "@custom-variant dark (&:is(.dark *));",
    "",
    `:root {\n${decl(cssVars.light)}\n}`,
    "",
    `.dark {\n${decl(cssVars.dark)}\n}`,
    "",
    `@theme inline {\n${themeLines.join("\n")}\n}`,
    "",
    "@layer base {\n  * {\n    @apply border-border outline-ring/50;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}",
    "",
  ].join("\n");
}

export function applyTokens(existing: string, cssVars: NonNullable<RegistryItem["cssVars"]>): string | null {
  if (existing.includes(CSS_MARKER)) return null; // already initialised
  return existing.replace(/\s*$/, "\n\n") + buildTokenCss(cssVars);
}

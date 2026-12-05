import { createHash } from "node:crypto";
import { z } from "zod";

/**
 * Schemas follow the shadcn registry specification
 * (https://ui.shadcn.com/docs/registry). Crista-specific data lives in `meta`
 * so that any shadcn-compatible tool can still consume the items.
 */

export const registryItemTypeSchema = z.enum([
  "registry:lib",
  "registry:block",
  "registry:component",
  "registry:ui",
  "registry:hook",
  "registry:page",
  "registry:file",
  "registry:style",
  "registry:theme",
  "registry:item",
]);
export type RegistryItemType = z.infer<typeof registryItemTypeSchema>;

/** Relative POSIX path with no traversal, no absolute roots, no drive letters. */
export const safeRelativePath = z
  .string()
  .min(1)
  .refine((p) => isSafeRelativePath(p), { message: "Unsafe file path" });

export function isSafeRelativePath(p: string): boolean {
  if (p.includes("\0") || p.includes("\\")) return false;
  if (p.startsWith("/") || /^[a-zA-Z]:/.test(p)) return false;
  // "~/" is shadcn's project-root marker for targets; treat the rest as relative
  const rest = p.startsWith("~/") ? p.slice(2) : p;
  return rest.split("/").every((seg) => seg !== ".." && seg !== "");
}

export const registryItemFileSchema = z.object({
  path: safeRelativePath,
  content: z.string().optional(),
  type: registryItemTypeSchema,
  target: safeRelativePath.optional(),
});
export type RegistryItemFile = z.infer<typeof registryItemFileSchema>;

export const accessSchema = z.enum(["free", "pro"]);
export type Access = z.infer<typeof accessSchema>;

export const semverSchema = z
  .string()
  .regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "Expected semver x.y.z");

export const cristaMetaSchema = z
  .object({
    version: semverSchema,
    access: accessSchema,
    license: z.string().min(1),
    /** path -> "sha256-<base64>" of the file content */
    integrity: z.record(z.string(), z.string().regex(/^sha256-[A-Za-z0-9+/]+=*$/)).optional(),
  })
  .loose();
export type CristaMeta = z.infer<typeof cristaMetaSchema>;

const cssVarsSchema = z
  .object({
    theme: z.record(z.string(), z.string()).optional(),
    light: z.record(z.string(), z.string()).optional(),
    dark: z.record(z.string(), z.string()).optional(),
  })
  .optional();

const npmPackageName = z
  .string()
  // version part limited to semver-range characters; no shell metacharacters
  .regex(/^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*(@[0-9A-Za-z.^~*=+-]+)?$/, "Invalid npm package spec");

export const registryItemSchema = z.object({
  $schema: z.string().optional(),
  name: z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "Slug must be kebab-case"),
  type: registryItemTypeSchema,
  title: z.string().optional(),
  description: z.string().optional(),
  author: z.string().optional(),
  dependencies: z.array(npmPackageName).optional(),
  devDependencies: z.array(npmPackageName).optional(),
  registryDependencies: z.array(z.string()).optional(),
  files: z.array(registryItemFileSchema).optional(),
  cssVars: cssVarsSchema,
  css: z.record(z.string(), z.unknown()).optional(),
  docs: z.string().optional(),
  categories: z.array(z.string()).optional(),
  meta: cristaMetaSchema,
});
export type RegistryItem = z.infer<typeof registryItemSchema>;

/** Index entry: same as an item but file content is omitted. */
export const registrySchema = z.object({
  $schema: z.string().optional(),
  name: z.string(),
  homepage: z.string().url(),
  items: z.array(registryItemSchema),
});
export type Registry = z.infer<typeof registrySchema>;

export function computeIntegrity(content: string): string {
  return "sha256-" + createHash("sha256").update(content, "utf8").digest("base64");
}

export const REGISTRY_SCHEMA_URL = "https://ui.shadcn.com/schema/registry.json";
export const REGISTRY_ITEM_SCHEMA_URL = "https://ui.shadcn.com/schema/registry-item.json";

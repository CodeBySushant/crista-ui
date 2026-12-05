import { describe, expect, it } from "vitest";
import { computeIntegrity, isSafeRelativePath, registryItemSchema } from "./index";

const base = {
  name: "button",
  type: "registry:ui",
  files: [{ path: "ui/button.tsx", type: "registry:ui", content: "x" }],
  meta: { version: "1.0.0", access: "free", license: "MIT" },
};

describe("registryItemSchema", () => {
  it("accepts a valid shadcn-style item", () => {
    expect(registryItemSchema.parse(base).name).toBe("button");
  });

  it("rejects traversal in file paths and targets", () => {
    for (const bad of ["../x.tsx", "a/../../b", "/etc/passwd", "C:/x", "a\\b"]) {
      expect(registryItemSchema.safeParse({ ...base, files: [{ path: bad, type: "registry:ui" }] }).success).toBe(false);
    }
    expect(
      registryItemSchema.safeParse({ ...base, files: [{ path: "ui/b.tsx", type: "registry:ui", target: "../../x" }] }).success,
    ).toBe(false);
  });

  it("requires Crista meta with semver and access", () => {
    expect(registryItemSchema.safeParse({ ...base, meta: { version: "1", access: "free", license: "MIT" } }).success).toBe(false);
    expect(registryItemSchema.safeParse({ ...base, meta: { version: "1.0.0", access: "gold", license: "MIT" } }).success).toBe(false);
  });

  it("rejects bad slugs and dependency specs", () => {
    expect(registryItemSchema.safeParse({ ...base, name: "Button" }).success).toBe(false);
    expect(registryItemSchema.safeParse({ ...base, dependencies: ["rm -rf /"] }).success).toBe(false);
    expect(registryItemSchema.safeParse({ ...base, dependencies: ["a@1&calc"] }).success).toBe(false);
    expect(registryItemSchema.safeParse({ ...base, dependencies: ["@radix-ui/react-slot@^1.2.0"] }).success).toBe(true);
  });
});

describe("helpers", () => {
  it("computes stable sha256 integrity", () => {
    expect(computeIntegrity("hello")).toBe("sha256-LPJNul+wow4m6DsqxbninhsWHlwfp0JecwQzYpOLmCQ=");
  });
  it("allows ~/ root marker", () => {
    expect(isSafeRelativePath("~/lib/utils.ts")).toBe(true);
    expect(isSafeRelativePath("~/../x")).toBe(false);
  });
});

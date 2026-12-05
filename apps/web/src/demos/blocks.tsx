"use client";

import type { ComponentType } from "react";
import { Dashboard01 } from "@/components/blocks/dashboard-01";
import { Hero01 } from "@/components/blocks/hero-01";
import { Login01 } from "@/components/blocks/login-01";
import { Pricing01 } from "@/components/blocks/pricing-01";

/** Blocks rendered full-page inside the preview iframe, from registry source. */
const blockDemos: Record<string, ComponentType> = {
  "hero-01": Hero01,
  "pricing-01": () => <Pricing01 />,
  "login-01": () => (
    <Login01
      providers={[{ label: "Continue with SSO", onClick: () => {} }]}
      onSubmit={async () => {
        await new Promise((r) => setTimeout(r, 900));
        throw new Error("This is a demo. No account was signed in.");
      }}
    />
  ),
  "dashboard-01": Dashboard01,
};

export function BlockDemo({ slug }: { slug: string }) {
  const Block = blockDemos[slug];
  return Block ? <Block /> : null;
}

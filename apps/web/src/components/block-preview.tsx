"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const widths = { desktop: "100%", tablet: "768px", mobile: "390px" } as const;
type Viewport = keyof typeof widths;

/** Real iframe so the block's own breakpoints respond to the chosen width. */
export function BlockPreview({ slug, title, height = 720 }: { slug: string; title: string; height?: number }) {
  const [viewport, setViewport] = useState<Viewport>("desktop");
  return (
    <div className="grid gap-3">
      <Tabs value={viewport} onValueChange={(v) => setViewport(v as Viewport)} className="items-end">
        <TabsList aria-label="Preview width">
          <TabsTrigger value="desktop">Desktop</TabsTrigger>
          <TabsTrigger value="tablet">Tablet</TabsTrigger>
          <TabsTrigger value="mobile">Mobile</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="flex justify-center overflow-hidden rounded-xl border border-border bg-muted/30 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
        <iframe
          src={`/preview/${slug}`}
          title={`${title} preview`}
          loading="lazy"
          className={cn("bg-background transition-[width] duration-300 ease-out", viewport !== "desktop" && "border-x border-border")}
          style={{ width: widths[viewport], height }}
        />
      </div>
    </div>
  );
}

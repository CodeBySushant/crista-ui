import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/server/catalog";

export const metadata: Metadata = { title: "Blocks" };

export default async function BlocksPage() {
  const blocks = await getCatalog("block");
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="text-3xl font-semibold tracking-[-0.02em]">Blocks</h1>
      <p className="mt-2 text-muted-foreground">Complete sections and pages, built from Crista UI components. Install one with a single command.</p>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {blocks.map((b) => (
          <li key={b.name}>
            <Link
              href={`/blocks/${b.name}`}
              className="group block overflow-hidden rounded-xl border border-border bg-card transition-[border-color,transform] duration-200 outline-none hover:-translate-y-0.5 hover:border-ring/40 focus-visible:ring-[3px] focus-visible:ring-ring/40 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]"
            >
              <div className="relative h-64 overflow-hidden border-b border-border bg-background" inert>
                {/* 1280px-wide render scaled down to a thumbnail */}
                <iframe
                  src={`/preview/${b.name}`}
                  title=""
                  aria-hidden="true"
                  tabIndex={-1}
                  loading="lazy"
                  className="pointer-events-none absolute top-0 left-0 h-[800px] w-[1280px] origin-top-left scale-[0.43]"
                />
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{b.description}</p>
                </div>
                <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground transition-colors group-hover:text-foreground">View →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getCatalog } from "@/server/catalog";

export const metadata: Metadata = { title: "Components" };

export default async function ComponentsPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="text-3xl font-semibold tracking-tight">Components</h1>
      <p className="mt-2 text-muted-foreground">Accessible, themeable React components you install as source.</p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.map((item) => (
          <li key={item.name}>
            <Link
              href={`/components/${item.name}`}
              className="flex h-full flex-col gap-2 rounded-xl border border-border p-5 transition-colors outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{item.title}</span>
                <Badge variant={item.meta.access === "pro" ? "default" : "secondary"}>{item.meta.access === "pro" ? "Pro" : "Free"}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

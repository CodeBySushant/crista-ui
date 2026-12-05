import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { CodeBlock, Command } from "@/components/command";
import { demos } from "@/demos";
import { getCatalog, getItem } from "@/server/catalog";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCatalog()).map((i) => ({ slug: i.name }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const item = await getItem((await params).slug);
  return item ? { title: item.title, description: item.description } : {};
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) notFound();
  const Demo = demos[slug];
  const deps = [...(item.dependencies ?? []), ...(item.registryDependencies ?? []).map((d) => `${d} (registry)`)];

  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/components" className="hover:text-foreground">
          Components
        </Link>{" "}
        / <span className="text-foreground">{item.title}</span>
      </nav>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{item.title}</h1>
        <Badge variant="secondary">{item.meta.access === "free" ? "Free" : "Pro"}</Badge>
        {item.categories?.map((c) => (
          <Badge key={c} variant="outline">
            {c}
          </Badge>
        ))}
      </div>
      <p className="mt-2 text-muted-foreground">{item.description}</p>

      <section aria-labelledby="preview" className="mt-10">
        <h2 id="preview" className="sr-only">
          Preview
        </h2>
        <div className="flex min-h-64 items-center justify-center rounded-xl border border-border bg-muted/30 p-10">
          {Demo ? <Demo /> : <p className="text-sm text-muted-foreground">No preview available.</p>}
        </div>
      </section>

      <section className="mt-10 grid gap-3">
        <h2 className="text-lg font-semibold">Installation</h2>
        <Command>{`npx crista-ui@latest add ${item.name}`}</Command>
      </section>

      <dl className="mt-10 grid gap-x-8 gap-y-3 rounded-xl border border-border p-5 text-sm sm:grid-cols-[8rem_1fr]">
        <dt className="text-muted-foreground">Version</dt>
        <dd className="font-mono">{item.meta.version}</dd>
        <dt className="text-muted-foreground">License</dt>
        <dd>{item.meta.license}</dd>
        <dt className="text-muted-foreground">Dependencies</dt>
        <dd className="font-mono">{deps.join(", ") || "none"}</dd>
      </dl>

      <section className="mt-10 grid gap-4">
        <h2 className="text-lg font-semibold">Source</h2>
        {item.files?.map((f) => (
          <div key={f.path} className="grid gap-2">
            <CodeBlock code={f.content ?? ""} filename={f.path} />
            <p className="font-mono text-xs text-muted-foreground">{item.meta.integrity?.[f.path]}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { BlockPreview } from "@/components/block-preview";
import { CodeBlock, Command } from "@/components/command";
import { getCatalog, getItem } from "@/server/catalog";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCatalog("block")).map((b) => ({ slug: b.name }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const item = await getItem((await params).slug);
  return item ? { title: item.title, description: item.description } : {};
}

function exportName(slug: string) {
  return slug.replace(/(^|-)(\w)/g, (_m, _d, c: string) => c.toUpperCase());
}

export default async function BlockPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item || item.type !== "registry:block") notFound();
  const uses = (item.registryDependencies ?? []).filter((d) => d !== "base");

  return (
    <div className="mx-auto max-w-7xl px-6 py-14">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/blocks" className="hover:text-foreground">
          Blocks
        </Link>{" "}
        / <span className="text-foreground">{item.title}</span>
      </nav>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">{item.title}</h1>
        <Badge>{item.meta.access === "free" ? "Free" : "Pro"}</Badge>
        {item.categories?.map((c) => (
          <Badge key={c} variant="outline">
            {c}
          </Badge>
        ))}
      </div>
      <p className="mt-2 max-w-3xl text-muted-foreground">{item.description}</p>

      <div className="mt-8">
        <BlockPreview slug={slug} title={item.title ?? slug} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_18rem]">
        <section className="grid content-start gap-6">
          <div className="grid gap-3">
            <h2 className="text-lg font-semibold">Installation</h2>
            <Command>{`npx cristaui@latest add ${slug}`}</Command>
          </div>
          <div className="grid gap-3">
            <h2 className="text-lg font-semibold">Usage</h2>
            <CodeBlock
              filename="app/page.tsx"
              code={`import { ${exportName(slug)} } from "@/components/blocks/${slug}";\n\nexport default function Page() {\n  return <${exportName(slug)} />;\n}`}
            />
          </div>
          <div className="grid gap-4">
            <h2 className="text-lg font-semibold">Source</h2>
            {item.files?.map((f) => (
              <CodeBlock key={f.path} code={f.content ?? ""} filename={`components/${f.path}`} />
            ))}
          </div>
        </section>
        <aside className="grid content-start gap-3 rounded-xl border border-border p-5 text-sm">
          <p className="font-medium">Built with</p>
          <ul className="flex flex-wrap gap-2">
            {uses.map((u) => (
              <li key={u}>
                <Link href={`/components/${u}`}>
                  <Badge variant="outline" className="hover:bg-accent">
                    {u}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 font-medium">Version</p>
          <p className="font-mono text-muted-foreground">{item.meta.version}</p>
          <p className="mt-2 font-medium">License</p>
          <p className="text-muted-foreground">{item.meta.license}</p>
        </aside>
      </div>
    </div>
  );
}

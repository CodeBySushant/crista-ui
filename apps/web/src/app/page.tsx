import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command } from "@/components/command";
import { HeroPreview, demos } from "@/demos";
import { getCatalog } from "@/server/catalog";

const steps = [
  { cmd: "npx cristaui@latest init", text: "Detects Next.js or Vite, your import alias and Tailwind v4, then adds design tokens and a cn() helper." },
  { cmd: "npx cristaui@latest add dialog", text: "Downloads source, verifies SHA-256 checksums and installs every dependency." },
  { cmd: "git diff", text: "The code is yours. Edit it freely; the CLI never overwrites your changes without asking." },
];

const featured = ["button", "dialog", "input", "tabs", "switch", "alert"];

export default async function Home() {
  const catalog = await getCatalog();
  const byName = new Map(catalog.map((i) => [i.name, i]));
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 mx-auto h-[28rem] max-w-4xl rounded-full bg-primary/15 blur-3xl dark:bg-primary/20"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 lg:grid-cols-[1.05fr_1fr] lg:py-28">
          <div className="flex flex-col gap-6">
            <Badge variant="outline" className="gap-2 bg-background/60 backdrop-blur">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              v0.2 · {catalog.length} free components
            </Badge>
            <h1 className="bg-linear-to-b from-foreground to-foreground/70 bg-clip-text text-4xl font-semibold tracking-[-0.035em] text-balance text-transparent sm:text-6xl">
              Build beautiful products faster.
            </h1>
            <p className="max-w-xl text-lg text-pretty text-muted-foreground">
              Production-ready React components, complete UI blocks and premium templates. Install directly into your project with
              one command.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/components">Explore Components</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/docs/installation">Get Started</Link>
              </Button>
            </div>
            <div className="max-w-md">
              <Command>npx cristaui@latest init</Command>
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em]">Components</h2>
            <p className="mt-1.5 text-muted-foreground">Every preview is the exact source the CLI installs.</p>
          </div>
          <Link href="/components" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            View all {catalog.length} →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((name) => {
            const item = byName.get(name);
            const Demo = demos[name];
            if (!item || !Demo) return null;
            return (
              <Link
                key={name}
                href={`/components/${name}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-[border-color,transform] duration-200 outline-none hover:-translate-y-0.5 hover:border-ring/40 focus-visible:ring-[3px] focus-visible:ring-ring/40 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]"
              >
                <div
                  className="pointer-events-none flex min-h-56 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] p-6"
                  inert
                >
                  <div className="origin-center scale-[0.85]">
                    <Demo />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border px-4 py-3">
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="text-xs text-muted-foreground transition-colors group-hover:text-foreground">View →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">You own the code</h2>
          <p className="mt-1.5 max-w-2xl text-muted-foreground">
            Crista UI copies source into your project instead of shipping a runtime library. No lock-in, no black boxes.
          </p>
          <ol className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.cmd} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04)]">
                <span className="flex size-6 items-center justify-center rounded-full border border-border text-xs font-medium text-muted-foreground">
                  {i + 1}
                </span>
                <code className="font-mono text-sm">{s.cmd}</code>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command } from "@/components/command";
import { HeroPreview, demos } from "@/demos";
import { getCatalog } from "@/server/catalog";

const steps = [
  { cmd: "npx crista-ui@latest init", text: "Detects Next.js or Vite, your alias and Tailwind v4, then adds design tokens and a cn() helper." },
  { cmd: "npx crista-ui@latest add button card", text: "Downloads source, verifies SHA-256 checksums and resolves dependencies." },
  { cmd: "git diff", text: "The code is now yours. Edit it freely; the CLI never overwrites changes without asking." },
];

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
          <div className="flex flex-col gap-6">
            <Badge variant="outline" className="rounded-full px-3">
              {catalog.length} free components · v0.1
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">Build beautiful products faster.</h1>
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
              <Command>npx crista-ui@latest init</Command>
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Components</h2>
            <p className="mt-1 text-muted-foreground">Every preview below is the exact source the CLI installs.</p>
          </div>
          <Link href="/components" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            View all
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {catalog.map((item) => {
            const Demo = demos[item.name];
            return (
              <Link
                key={item.name}
                href={`/components/${item.name}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border transition-colors hover:border-ring/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
              >
                <div className="pointer-events-none flex min-h-44 items-center justify-center bg-muted/40 p-6" inert>
                  {Demo ? <Demo /> : null}
                </div>
                <div className="flex items-center justify-between border-t border-border px-4 py-3">
                  <span className="font-medium">{item.title}</span>
                  <span className="text-xs text-muted-foreground">{item.meta.access === "free" ? "Free" : "Pro"}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-2xl font-semibold tracking-tight">You own the code</h2>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Like shadcn/ui, Crista UI copies source into your project instead of shipping a runtime library.
          </p>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.cmd} className="flex flex-col gap-3">
                <span className="text-sm font-medium text-muted-foreground">Step {i + 1}</span>
                <code className="rounded-md border border-border bg-background px-3 py-2 font-mono text-sm">{s.cmd}</code>
                <p className="text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

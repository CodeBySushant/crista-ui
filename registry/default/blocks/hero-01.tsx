import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Product hero with announcement, headline, CTAs and an app-window mockup.
 * Replace the copy and links; the mockup is pure markup, no images required.
 */
export function Hero01() {
  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-48 -z-10 mx-auto h-[32rem] max-w-5xl rounded-full bg-primary/15 blur-3xl"
      />
      <div className="mx-auto flex max-w-6xl flex-col items-center px-6 pt-24 pb-16 text-center sm:pt-32">
        <Badge asChild variant="outline" className="gap-2 bg-background/60 py-1 pr-1 pl-3 backdrop-blur">
          <a href="#changelog">
            Introducing workflows
            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] text-primary-foreground">New</span>
          </a>
        </Badge>
        <h1 className="mt-6 max-w-3xl bg-linear-to-b from-foreground to-foreground/70 bg-clip-text text-4xl font-semibold tracking-[-0.035em] text-balance text-transparent sm:text-6xl">
          The fastest way to ship your next product
        </h1>
        <p className="mt-5 max-w-xl text-lg text-pretty text-muted-foreground">
          Plan, build and launch with one workspace for your whole team. Designed for speed, built for focus.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild>
            <a href="#signup">Start for free</a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="#demo">Book a demo</a>
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">No credit card required · Free for small teams</p>

        <div className="relative mt-16 w-full max-w-5xl">
          <div className="overflow-hidden rounded-xl border border-border bg-card text-left shadow-[0_24px_80px_-24px_rgb(0_0_0/0.35)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_32px_100px_-24px_rgb(0_0_0/0.9)]">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="ml-3 h-5 w-48 rounded-md bg-muted" />
            </div>
            <div className="grid min-h-72 grid-cols-[11rem_1fr] max-sm:grid-cols-1" aria-hidden="true">
              <div className="hidden flex-col gap-2 border-r border-border p-4 sm:flex">
                {[60, 75, 50, 68, 44].map((w, i) => (
                  <span key={i} className={i === 1 ? "h-7 rounded-md bg-accent" : "h-7"}>
                    <span className="m-2 block h-3 rounded bg-muted" style={{ width: `${w}%` }} />
                  </span>
                ))}
              </div>
              <div className="grid content-start gap-3 p-5">
                <div className="grid grid-cols-3 gap-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="rounded-lg border border-border p-3">
                      <span className="block h-2.5 w-1/2 rounded bg-muted" />
                      <span className="mt-3 block h-5 w-2/3 rounded bg-foreground/15" />
                    </div>
                  ))}
                </div>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
                    <span className="size-4 rounded-full border border-border" />
                    <span className="h-2.5 flex-1 rounded bg-muted" style={{ maxWidth: `${70 - i * 10}%` }} />
                    <span className="ml-auto h-4 w-14 rounded-full bg-primary/20" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

const nav = [
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/docs/installation", label: "Docs" },
  { href: "/docs/cli", label: "CLI" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden="true" className="inline-block size-5 rotate-45 rounded-[5px] bg-primary" />
          Crista UI
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-sm text-muted-foreground">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="transition-colors hover:text-foreground">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <p>
          Crista UI by{" "}
          <a href="https://cristaenterprises.com" className="underline-offset-4 hover:text-foreground hover:underline">
            Crista Enterprises
          </a>
        </p>
        <p>Free components are MIT licensed.</p>
      </div>
    </footer>
  );
}

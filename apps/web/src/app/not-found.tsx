import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
    <SiteHeader />
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-28 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">That page doesn&apos;t exist, or it hasn&apos;t been published yet.</p>
      <Button asChild variant="outline">
        <Link href="/components">Browse components</Link>
      </Button>
    </div>
    </>
  );
}

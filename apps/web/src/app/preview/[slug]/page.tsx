import { notFound } from "next/navigation";
import { BlockDemo } from "@/demos/blocks";
import { getCatalog } from "@/server/catalog";
import { ThemeSync } from "./theme-sync";

export const dynamicParams = false;
export const metadata = { robots: { index: false } };

export async function generateStaticParams() {
  return (await getCatalog("block")).map((b) => ({ slug: b.name }));
}

/** Bare page rendered inside the block preview iframe. */
export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(await getCatalog("block")).some((b) => b.name === slug)) notFound();
  return (
    <div className="min-h-dvh bg-background">
      <ThemeSync />
      <BlockDemo slug={slug} />
    </div>
  );
}

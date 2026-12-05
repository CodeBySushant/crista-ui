import type { Metadata } from "next";
import { themeScript } from "@/components/theme-toggle";
import { siteUrl } from "@/server/catalog";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Crista UI: Build beautiful products faster", template: "%s · Crista UI" },
  description:
    "Production-ready React components, complete UI blocks and premium templates. Install directly into your project with one command.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}

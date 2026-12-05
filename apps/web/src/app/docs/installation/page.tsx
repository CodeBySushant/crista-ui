import type { Metadata } from "next";
import { CodeBlock, Command } from "@/components/command";

export const metadata: Metadata = { title: "Installation" };

export default function Installation() {
  return (
    <>
      <h1>Installation</h1>
      <p>Crista UI works with React 19 projects using TypeScript and Tailwind CSS v4, on Next.js (App or Pages Router) or Vite.</p>

      <h2>Requirements</h2>
      <ul>
        <li>Node.js 20 or newer</li>
        <li>A tsconfig.json with an import alias such as {'"@/*": ["./src/*"]'}</li>
        <li>Tailwind CSS v4, with @import &quot;tailwindcss&quot; in your global stylesheet</li>
      </ul>

      <h2>1. Initialize</h2>
      <Command>npx crista-ui@latest init</Command>
      <p>
        This writes <code>crista.json</code>, adds <code>lib/utils.ts</code>, installs <code>clsx</code>, <code>tailwind-merge</code>{" "}
        and <code>class-variance-authority</code>, and appends Crista design tokens to your CSS. Your existing CSS is preserved.
      </p>

      <h2>2. Add components</h2>
      <Command>npx crista-ui@latest add button card input</Command>

      <h2>3. Use them</h2>
      <CodeBlock
        filename="app/page.tsx"
        code={`import { Button } from "@/components/ui/button";

export default function Page() {
  return <Button>Get started</Button>;
}`}
      />

      <h2>Check your setup</h2>
      <Command>npx crista-ui@latest doctor</Command>
    </>
  );
}

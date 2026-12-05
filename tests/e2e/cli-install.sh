#!/usr/bin/env bash
# End-to-end: install the *packed* cristaui CLI into clean Vite and Next.js
# projects, add components from a locally served registry, then build and
# check that the components render.
#
# Usage: tests/e2e/cli-install.sh [workdir]
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
WORK="${1:-$(mktemp -d)}"
PORT="${PORT:-4873}"
mkdir -p "$WORK"
echo "work dir: $WORK"

pnpm -C "$ROOT" registry:build >/dev/null
pnpm -C "$ROOT/packages/cli" build >/dev/null
TARBALL="$(cd "$ROOT/packages/cli" && npm pack --pack-destination "$WORK" --silent)"
CLI="$WORK/$TARBALL"
echo "packed: $TARBALL"
tar -tzf "$CLI" | sed 's/^/  /'

# serve the generated registry like the production /r/ endpoint
node -e '
const http=require("http"),fs=require("fs"),path=require("path");
const root=process.argv[1];
http.createServer((q,s)=>{const f=path.join(root,path.normalize(decodeURIComponent(q.url)).replace(/^\/r\//,""));
 if(!f.startsWith(root)||!fs.existsSync(f)){s.writeHead(404);return s.end()}
 s.writeHead(200,{"content-type":"application/json"});fs.createReadStream(f).pipe(s)}).listen(+process.argv[2]);
' "$ROOT/apps/web/public/r" "$PORT" &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
export CRISTA_REGISTRY_URL="http://localhost:$PORT/r"
sleep 0.5

crista() { npx --yes --package "$CLI" cristaui "$@"; }

USAGE='"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Switch } from "@/components/ui/switch";

export default function Demo() {
  return (
    <Card variant="elevated" className="m-8 max-w-sm">
      <CardHeader>
        <CardTitle>Crista UI</CardTitle>
        <CardDescription>Installed by the CLI</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button>Primary</Button>
        <Button variant="outline" size="sm" loading>Outline</Button>
        <Switch defaultChecked aria-label="toggle" />
        <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">A</TabsTrigger></TabsList><TabsContent value="a">Tab A</TabsContent></Tabs>
        <Tooltip><TooltipTrigger asChild><Button variant="ghost">Hover</Button></TooltipTrigger><TooltipContent>Tip</TooltipContent></Tooltip>
        <Dialog><DialogTrigger asChild><Button>Open</Button></DialogTrigger><DialogContent><DialogTitle>Hi</DialogTitle></DialogContent></Dialog>
      </CardContent>
    </Card>
  );
}'

# ---------- Vite + React + TS + Tailwind v4 ----------
echo "== Vite =="
cd "$WORK"
rm -rf vite-app
npm create vite@latest vite-app -- --template react-ts --no-interactive >/dev/null
cd vite-app
npm install --silent
npm install --silent tailwindcss @tailwindcss/vite
cat > vite.config.ts <<'EOF'
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
});
EOF
node -e '
const fs=require("fs");
for (const f of ["tsconfig.json","tsconfig.app.json"]) {
  let s=fs.readFileSync(f,"utf8");
  s=s.replace(/"compilerOptions"\s*:\s*\{/, "\"compilerOptions\": {\n    \"paths\": { \"@/*\": [\"./src/*\"] },");
  if(!/compilerOptions/.test(s)) s=s.replace(/^\{/, "{\n  \"compilerOptions\": { \"paths\": { \"@/*\": [\"./src/*\"] } },");
  fs.writeFileSync(f,s);
}'
printf '@import "tailwindcss";\n' > src/index.css
echo "/* existing user rule */ .keep-me { color: rebeccapurple; }" >> src/index.css

crista doctor || true
crista init --yes
crista add button card dialog tabs tooltip switch --yes
crista add dashboard-01 pricing-01 login-01 hero-01 --yes
test -f src/components/blocks/dashboard-01/index.tsx && echo "blocks: multi-file block installed"
echo "$USAGE" > src/Demo.tsx
printf 'import Demo from "./Demo";\nimport { Dashboard01 } from "@/components/blocks/dashboard-01";\nimport { Pricing01 } from "@/components/blocks/pricing-01";\nimport { Login01 } from "@/components/blocks/login-01";\nimport { Hero01 } from "@/components/blocks/hero-01";\nexport default function App() { return <><Demo /><Hero01 /><Pricing01 /><Login01 /><Dashboard01 /></>; }\n' > src/App.tsx

# conflict handling: a modified file must not be overwritten without consent
echo "// my local edit" >> src/components/ui/button.tsx
crista add button --yes
grep -q "my local edit" src/components/ui/button.tsx && echo "conflict: local edit preserved"
grep -q "keep-me" src/index.css && echo "css: user rules preserved"

npm run build
grep -q "bg-primary" dist/assets/*.css && echo "vite: utilities generated for installed component"
# render check via SSR
cat > ssr-check.tsx <<'EOF'
import { renderToString } from "react-dom/server";
import Demo from "./src/Demo";
const html = renderToString(<Demo />);
if (!html.includes('data-slot="button"') || !html.includes("Primary")) { console.error(html); process.exit(1); }
console.log("vite: SSR render ok ->", html.slice(0, 120) + "...");
EOF
npx --yes vite-node ssr-check.tsx 2>/dev/null || npx --yes tsx ssr-check.tsx

# ---------- Next.js App Router + Tailwind v4 ----------
echo "== Next.js =="
cd "$WORK"
rm -rf next-app
npx --yes create-next-app@latest next-app --ts --tailwind --app --eslint=false --no-src-dir \
  --import-alias "@/*" --use-npm --turbopack --yes --disable-git >/dev/null 2>&1 || \
npx --yes create-next-app@latest next-app --ts --tailwind --app --no-eslint --no-src-dir \
  --import-alias "@/*" --use-npm --yes
cd next-app
# template layout pulls Google Fonts; replace so the build works offline/in CI
cat > app/layout.tsx <<'EOF2'
import "./globals.css";
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
EOF2
crista init --yes
crista add button card dialog tabs tooltip switch dashboard-01 --yes
echo "$USAGE" > components/demo.tsx
printf 'import Demo from "@/components/demo";\nimport { Dashboard01 } from "@/components/blocks/dashboard-01";\nexport default function Page() { return <><Demo /><Dashboard01 /></>; }\n' > app/page.tsx
npm run build
grep -q 'data-slot="button"' .next/server/app/index.html && echo "next: prerendered page contains the installed Button"
grep -q "Recent deployments" .next/server/app/index.html && echo "next: dashboard-01 block prerendered"

echo "E2E OK"

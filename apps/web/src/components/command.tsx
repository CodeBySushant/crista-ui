import { CopyButton } from "./copy-button";

export function Command({ children }: { children: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/50 py-2 pr-2 pl-4 font-mono text-sm">
      <code className="overflow-x-auto whitespace-nowrap">
        <span className="text-muted-foreground select-none">$ </span>
        {children}
      </code>
      <CopyButton value={children} />
    </div>
  );
}

export function CodeBlock({ code, filename }: { code: string; filename?: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-2">
        <span className="font-mono text-xs text-muted-foreground">{filename ?? "code"}</span>
        <CopyButton value={code} />
      </div>
      <pre className="max-h-[32rem] overflow-auto bg-card p-4 font-mono text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

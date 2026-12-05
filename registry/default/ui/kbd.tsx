import * as React from "react";

import { cn } from "@/lib/utils";

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-[4px] border border-border bg-muted px-1 font-sans text-[11px] font-medium text-muted-foreground select-none",
        "shadow-[inset_0_-1px_0_var(--border)] dark:bg-white/[0.06] [&_svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

/** Groups keys for a shortcut, e.g. <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> */
function KbdGroup({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props} />;
}

export { Kbd, KbdGroup };

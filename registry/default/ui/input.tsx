import * as React from "react";

import { cn } from "@/lib/utils";

const fieldBase =
  "rounded-md border border-input bg-background shadow-xs transition-[color,border-color,box-shadow] dark:bg-white/[0.03]";

function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldBase,
        "flex h-9 w-full min-w-0 px-3 py-1 text-sm outline-none",
        "placeholder:text-muted-foreground/70 file:border-0 file:bg-transparent file:text-sm file:font-medium",
        "hover:border-ring/40 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Wraps an Input with leading/trailing addons (icons, prefixes, buttons).
 * The group draws the border and focus ring; the inner input is borderless.
 */
function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      className={cn(
        fieldBase,
        "flex h-9 w-full min-w-0 items-center overflow-hidden",
        "hover:border-ring/40 has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/25",
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20",
        "has-[input:disabled]:opacity-50",
        "[&>[data-slot=input]]:h-full [&>[data-slot=input]]:flex-1 [&>[data-slot=input]]:rounded-none [&>[data-slot=input]]:border-0 [&>[data-slot=input]]:bg-transparent [&>[data-slot=input]]:shadow-none [&>[data-slot=input]]:ring-0 [&>[data-slot=input]]:focus-visible:ring-0",
        "[&>[data-slot=input-addon]:first-child]:pr-0 [&>[data-slot=input-addon]:last-child]:pl-0",
        className,
      )}
      {...props}
    />
  );
}

function InputAddon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-addon"
      className={cn(
        "flex h-full shrink-0 items-center gap-1 px-3 text-sm text-muted-foreground select-none [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export { Input, InputGroup, InputAddon };

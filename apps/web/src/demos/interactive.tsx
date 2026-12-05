"use client";

import { useId, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CounterDemo() {
  const [n, setN] = useState(0);
  return (
    <Button variant="outline" onClick={() => setN((x) => x + 1)} aria-live="polite">
      Clicked {n} {n === 1 ? "time" : "times"}
    </Button>
  );
}

export function InputDemo({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const invalid = submitted !== null && value.trim().length < 3;

  return (
    <form
      className="grid w-full max-w-sm gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(value);
      }}
    >
      <label htmlFor={id} className="text-sm font-medium">
        Key name
      </label>
      <div className="flex gap-2">
        <Input
          id={id}
          placeholder="production-ci"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-err` : undefined}
        />
        <Button type="submit">{compact ? "Create" : "Save"}</Button>
      </div>
      {invalid && (
        <p id={`${id}-err`} className="text-xs text-destructive">
          Use at least 3 characters.
        </p>
      )}
      {submitted !== null && !invalid && (
        <Alert>
          <AlertDescription>
            Created <span className="font-mono text-foreground">{submitted}</span>
          </AlertDescription>
        </Alert>
      )}
    </form>
  );
}

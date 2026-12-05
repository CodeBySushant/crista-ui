"use client";

import { useId, useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, InputAddon, InputGroup } from "@/components/ui/input";

export interface Login01Props {
  /** Called with the credentials. Throw an Error to show its message. */
  onSubmit?: (values: { email: string; password: string }) => Promise<void> | void;
  /** Optional OAuth buttons, e.g. [{ label: "Continue with GitHub", onClick }] */
  providers?: { label: string; onClick: () => void }[];
}

/** Sign-in page: centered card, email + password, show/hide, error and loading states. */
export function Login01({ onSubmit, providers = [] }: Login01Props) {
  const id = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    if (!email || !password) return setError("Enter your email and password.");
    setError(null);
    setPending(true);
    try {
      await onSubmit?.({ email, password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-12">
      <div className="grid w-full max-w-sm gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span aria-hidden="true" className="size-9 rotate-45 rounded-lg bg-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]" />
          <h1 className="text-xl font-semibold tracking-[-0.02em]">Welcome back</h1>
        </div>
        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Use your work email to continue.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="grid gap-4">
              {providers.length > 0 && (
                <>
                  <div className="grid gap-2">
                    {providers.map((p) => (
                      <Button key={p.label} type="button" variant="outline" onClick={p.onClick}>
                        {p.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="h-px flex-1 bg-border" />
                    or
                    <span className="h-px flex-1 bg-border" />
                  </div>
                </>
              )}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="grid gap-1.5">
                <label htmlFor={`${id}-email`} className="text-sm font-medium">
                  Email
                </label>
                <Input id={`${id}-email`} name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
              </div>
              <div className="grid gap-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor={`${id}-password`} className="text-sm font-medium">
                    Password
                  </label>
                  <a href="#forgot" className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                    Forgot password?
                  </a>
                </div>
                <InputGroup>
                  <Input
                    id={`${id}-password`}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                  />
                  <InputAddon>
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="cursor-pointer rounded text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
                      aria-pressed={showPassword}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </InputAddon>
                </InputGroup>
              </div>
              <Button type="submit" loading={pending} className="mt-1 w-full">
                Sign in
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <a href="#signup" className="font-medium text-foreground underline-offset-4 hover:underline">
            Create one
          </a>
        </p>
      </div>
    </div>
  );
}

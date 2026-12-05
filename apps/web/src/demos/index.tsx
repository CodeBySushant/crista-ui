import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CounterDemo, InputDemo } from "./interactive";

const Info = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </svg>
);

/** Live previews rendered from the actual registry source. */
export const demos: Record<string, () => ReactNode> = {
  button: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Default</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Delete</Button>
      <Button variant="link">Link</Button>
      <Button disabled>Disabled</Button>
      <CounterDemo />
    </div>
  ),
  input: () => <InputDemo />,
  card: () => (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Deploy project</CardTitle>
        <CardDescription>Ship your changes to production.</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">3 commits ahead of main.</CardContent>
      <CardFooter className="justify-end">
        <Button variant="outline" size="sm">Cancel</Button>
        <Button size="sm">Deploy</Button>
      </CardFooter>
    </Card>
  ),
  badge: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  ),
  alert: () => (
    <div className="grid w-full max-w-md gap-3">
      <Alert>
        <Info />
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>Run crista-ui add to pull the latest version.</AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <Info />
        <AlertTitle>Checksum mismatch</AlertTitle>
        <AlertDescription>The download was rejected and nothing was written.</AlertDescription>
      </Alert>
    </div>
  ),
};

export function HeroPreview() {
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Create an API key</CardTitle>
          <Badge variant="secondary">Free</Badge>
        </div>
        <CardDescription>Keys are hashed at rest and shown once.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <InputDemo compact />
      </CardContent>
    </Card>
  );
}

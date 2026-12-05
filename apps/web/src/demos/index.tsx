import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Icon } from "./icons";
import {
  AccordionDemo,
  AvatarDemo,
  DropdownMenuDemo,
  PopoverDemo,
  SelectDemo,
  SheetDemo,
  AlertDemo,
  DialogDemo,
  InputDemo,
  KbdDemo,
  LoadingButtonDemo,
  SkeletonDemo,
  SwitchDemo,
  TabsDemo,
  TooltipDemo,
} from "./interactive";

export { HeroPreview } from "./interactive";

/** Live previews rendered from the actual registry source. */
export const demos: Record<string, () => ReactNode> = {
  button: () => (
    <div className="grid justify-items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button>
          <Icon.plus /> New project
        </Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">
          Continue <Icon.arrow />
        </Button>
        <LoadingButtonDemo />
        <Button variant="link">Learn more</Button>
      </div>
    </div>
  ),
  input: () => <InputDemo />,
  card: () => (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Deploy project</CardTitle>
          <CardDescription>3 commits ahead of main.</CardDescription>
          <CardAction>
            <Badge variant="info" dot>
              Ready
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="justify-end">
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
          <Button size="sm">Deploy</Button>
        </CardFooter>
      </Card>
      <Card variant="interactive" tabIndex={0}>
        <CardHeader>
          <CardTitle>Interactive</CardTitle>
          <CardDescription>Lifts on hover. Use for links and selectable tiles.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">12 components · 4 blocks</CardContent>
      </Card>
    </div>
  ),
  badge: () => (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge variant="default">New</Badge>
      <Badge>Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="info" dot>
        In review
      </Badge>
      <Badge variant="success" dot>
        Operational
      </Badge>
      <Badge variant="warning" dot>
        Degraded
      </Badge>
      <Badge variant="destructive" dot>
        Outage
      </Badge>
    </div>
  ),
  alert: () => <AlertDemo />,
  dialog: () => <DialogDemo />,
  tabs: () => <TabsDemo />,
  tooltip: () => <TooltipDemo />,
  switch: () => <SwitchDemo />,
  skeleton: () => <SkeletonDemo />,
  kbd: () => <KbdDemo />,
  select: () => <SelectDemo />,
  "dropdown-menu": () => <DropdownMenuDemo />,
  popover: () => <PopoverDemo />,
  sheet: () => <SheetDemo />,
  accordion: () => <AccordionDemo />,
  avatar: () => <AvatarDemo />,
};

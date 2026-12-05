"use client";

import { useId, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input, InputAddon, InputGroup } from "@/components/ui/input";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Icon } from "./icons";

export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      variant="secondary"
      loading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1600);
      }}
    >
      {loading ? "Deploying…" : "Deploy"}
    </Button>
  );
}

export function InputDemo() {
  const id = useId();
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = touched && !/^[a-z0-9-]{3,}$/.test(value);
  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-email`} className="text-sm font-medium">
          Email
        </label>
        <Input id={`${id}-email`} type="email" placeholder="you@company.com" />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          Project URL
        </label>
        <InputGroup>
          <InputAddon className="border-r border-border bg-muted/50 pr-3 dark:bg-white/[0.03]">https://</InputAddon>
          <Input
            id={id}
            placeholder="my-project"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={invalid || undefined}
            aria-describedby={`${id}-help`}
          />
          <InputAddon>.crista.app</InputAddon>
        </InputGroup>
        <p id={`${id}-help`} className={invalid ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
          {invalid ? "Use 3+ lowercase letters, numbers or dashes." : "Lowercase letters, numbers and dashes."}
        </p>
      </div>
      <InputGroup>
        <InputAddon>
          <Icon.search />
        </InputAddon>
        <Input placeholder="Search components" aria-label="Search components" />
        <InputAddon>
          <Kbd>⌘K</Kbd>
        </InputAddon>
      </InputGroup>
    </div>
  );
}

export function AlertDemo() {
  const [visible, setVisible] = useState(true);
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert variant="info">
        <Icon.info />
        <AlertTitle>Update available</AlertTitle>
        <AlertDescription>Version 0.2.0 adds Dialog, Tabs and Tooltip.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <Icon.check />
        <AlertTitle>Checksums verified</AlertTitle>
        <AlertDescription>All 4 files matched their published SHA-256.</AlertDescription>
      </Alert>
      {visible ? (
        <Alert variant="warning" onDismiss={() => setVisible(false)}>
          <Icon.alert />
          <AlertTitle>Local changes detected</AlertTitle>
          <AlertDescription>button.tsx was skipped to keep your edits.</AlertDescription>
        </Alert>
      ) : (
        <Button variant="ghost" size="sm" className="justify-self-start" onClick={() => setVisible(true)}>
          Restore dismissed alert
        </Button>
      )}
    </div>
  );
}

export function DialogDemo() {
  const [name, setName] = useState("Production");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Rename environment</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename environment</DialogTitle>
          <DialogDescription>This changes the label shown in your dashboard and CLI output.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <label htmlFor="env-name" className="text-sm font-medium">
            Name
          </label>
          <Input id="env-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save changes</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TabsDemo() {
  return (
    <div className="grid w-full max-w-md gap-8">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="text-sm text-muted-foreground">
          12 components installed across 3 projects.
        </TabsContent>
        <TabsContent value="usage" className="text-sm text-muted-foreground">
          1,284 installs this month.
        </TabsContent>
        <TabsContent value="settings" className="text-sm text-muted-foreground">
          Registry: ui.cristaenterprises.com/r
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="code">
        <TabsList variant="underline">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
          <TabsTrigger value="changelog">Changelog</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}

export function TooltipDemo() {
  return (
    <div className="flex items-center gap-2">
      {[
        { label: "Bold", key: "⌘B", icon: <Icon.bold /> },
        { label: "Italic", key: "⌘I", icon: <Icon.italic /> },
        { label: "Insert link", key: "⌘K", icon: <Icon.link /> },
      ].map((t) => (
        <Tooltip key={t.label}>
          <TooltipTrigger asChild>
            <Button variant="outline" size="icon" aria-label={t.label}>
              {t.icon}
            </Button>
          </TooltipTrigger>
          <TooltipContent shortcut={t.key}>{t.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

export function SwitchDemo() {
  const [prefs, setPrefs] = useState({ email: true, deploys: false, digest: true });
  const rows = [
    { key: "email", label: "Email notifications", hint: "Release notes and security advisories" },
    { key: "deploys", label: "Deploy alerts", hint: "When a registry version is published" },
    { key: "digest", label: "Weekly digest", hint: "Summary of installs and usage" },
  ] as const;
  return (
    <div className="grid w-full max-w-sm divide-y divide-border rounded-lg border border-border">
      {rows.map((r) => (
        <label key={r.key} className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3">
          <span className="grid gap-0.5">
            <span className="text-sm font-medium">{r.label}</span>
            <span className="text-xs text-muted-foreground">{r.hint}</span>
          </span>
          <Switch checked={prefs[r.key]} onCheckedChange={(v) => setPrefs((p) => ({ ...p, [r.key]: v }))} />
        </label>
      ))}
    </div>
  );
}

export function SkeletonDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-4">
      <Skeleton className="size-11 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

export function KbdDemo() {
  return (
    <div className="grid gap-3 text-sm text-muted-foreground">
      <p className="flex items-center gap-2">
        Open command menu
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </p>
      <p className="flex items-center gap-2">
        Toggle theme
        <KbdGroup>
          <Kbd>⇧</Kbd>
          <Kbd>⌘</Kbd>
          <Kbd>L</Kbd>
        </KbdGroup>
      </p>
    </div>
  );
}

/** Composite shown in the homepage hero. */
export function HeroPreview() {
  const [enabled, setEnabled] = useState(true);
  return (
    <Card variant="elevated" className="w-full gap-5">
      <CardHeader>
        <CardTitle>Registry settings</CardTitle>
        <CardDescription>Control how your team installs components.</CardDescription>
        <CardAction>
          <Badge variant="success" dot>
            Healthy
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-5">
        <Tabs defaultValue="general">
          <TabsList className="w-full">
            <TabsTrigger value="general" className="flex-1">
              General
            </TabsTrigger>
            <TabsTrigger value="access" className="flex-1">
              Access
            </TabsTrigger>
            <TabsTrigger value="billing" className="flex-1">
              Billing
            </TabsTrigger>
          </TabsList>
          <TabsContent value="general" className="grid gap-4 pt-2">
            <InputGroup>
              <InputAddon className="border-r border-border pr-3">https://</InputAddon>
              <Input defaultValue="ui.cristaenterprises.com/r" aria-label="Registry URL" />
            </InputGroup>
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">Verify checksums</span>
                <span className="text-xs text-muted-foreground">Reject files that don’t match SHA-256</span>
              </span>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </label>
          </TabsContent>
          <TabsContent value="access" className="pt-2 text-sm text-muted-foreground">
            Pro resources require a signed-in account.
          </TabsContent>
          <TabsContent value="billing" className="pt-2 text-sm text-muted-foreground">
            Plans are managed from your dashboard.
          </TabsContent>
        </Tabs>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            Save with
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>S</Kbd>
            </KbdGroup>
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <LoadingSaveButton />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSaveButton() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      size="sm"
      loading={loading}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1400);
      }}
    >
      Save changes
    </Button>
  );
}

/* ---------- v0.3 components ---------- */

export function SelectDemo() {
  return (
    <div className="grid w-full max-w-xs gap-1.5">
      <label htmlFor="region" className="text-sm font-medium">
        Region
      </label>
      <Select defaultValue="fra1">
        <SelectTrigger id="region" className="w-full">
          <SelectValue placeholder="Select a region" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Europe</SelectLabel>
            <SelectItem value="fra1">Frankfurt</SelectItem>
            <SelectItem value="lhr1">London</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Asia</SelectLabel>
            <SelectItem value="bom1">Mumbai</SelectItem>
            <SelectItem value="sin1">Singapore</SelectItem>
            <SelectItem value="hnd1" disabled>
              Tokyo (soon)
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export function DropdownMenuDemo() {
  const [panel, setPanel] = useState(true);
  const [density, setDensity] = useState("comfortable");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="center">
        <DropdownMenuLabel>My account</DropdownMenuLabel>
        <DropdownMenuItem>
          Profile <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          Settings <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Invite users</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>By email</DropdownMenuItem>
            <DropdownMenuItem>Copy invite link</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={panel} onCheckedChange={setPanel}>
          Show side panel
        </DropdownMenuCheckboxItem>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Set dimensions</Button>
      </PopoverTrigger>
      <PopoverContent className="grid gap-4">
        <div className="grid gap-1">
          <p className="text-sm font-medium">Dimensions</p>
          <p className="text-xs text-muted-foreground">Set the size of the preview frame.</p>
        </div>
        {[
          ["Width", "1280px"],
          ["Height", "800px"],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[4rem_1fr] items-center gap-3">
            <label htmlFor={`dim-${label}`} className="text-sm text-muted-foreground">
              {label}
            </label>
            <Input id={`dim-${label}`} defaultValue={value} className="h-8" />
          </div>
        ))}
      </PopoverContent>
    </Popover>
  );
}

export function SheetDemo() {
  return (
    <div className="flex gap-2">
      {(["right", "left", "bottom"] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline" className="capitalize">
              {side}
            </Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Edit profile</SheetTitle>
              <SheetDescription>Changes are saved to your workspace.</SheetDescription>
            </SheetHeader>
            <div className="grid gap-1.5 px-6">
              <label htmlFor={`name-${side}`} className="text-sm font-medium">
                Name
              </label>
              <Input id={`name-${side}`} defaultValue="Jordan Diaz" />
            </div>
            <SheetFooter>
              <SheetClose asChild>
                <Button>Save changes</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}

export function AccordionDemo() {
  return (
    <Accordion type="single" collapsible defaultValue="own" className="w-full max-w-md">
      <AccordionItem value="own">
        <AccordionTrigger>Do I own the code?</AccordionTrigger>
        <AccordionContent>Yes. Components are copied into your project as source you can edit freely.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="frameworks">
        <AccordionTrigger>Which frameworks are supported?</AccordionTrigger>
        <AccordionContent>Next.js (App and Pages Router) and Vite with React 19, TypeScript and Tailwind CSS v4.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="updates">
        <AccordionTrigger>How do updates work?</AccordionTrigger>
        <AccordionContent>Run add again. The CLI shows a diff and never overwrites your edits without asking.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function AvatarDemo() {
  return (
    <div className="flex items-center gap-6">
      <Avatar className="size-10">
        <AvatarFallback>JD</AvatarFallback>
      </Avatar>
      <AvatarGroup>
        {["MC", "AR", "LO", "SP"].map((i) => (
          <Avatar key={i}>
            <AvatarFallback>{i}</AvatarFallback>
          </Avatar>
        ))}
        <Avatar>
          <AvatarFallback className="bg-primary text-primary-foreground">+3</AvatarFallback>
        </Avatar>
      </AvatarGroup>
    </div>
  );
}

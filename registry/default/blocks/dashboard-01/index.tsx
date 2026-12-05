"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input, InputAddon, InputGroup } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ActivityTable } from "@/components/blocks/dashboard-01/activity-table";
import { Sidebar, SidebarNav, WorkspaceSwitcher } from "@/components/blocks/dashboard-01/sidebar";
import { Stats } from "@/components/blocks/dashboard-01/stats";

/** Application shell: sidebar, top bar with search and account menu, KPIs and a deployments table. */
export function Dashboard01() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur lg:px-6">
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="lg:hidden" aria-label="Open navigation">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-4 p-3 pt-14">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <WorkspaceSwitcher />
              <SidebarNav onNavigate={() => setNavOpen(false)} />
            </SheetContent>
          </Sheet>
          <h1 className="text-sm font-medium">Overview</h1>
          <InputGroup className="ml-auto hidden h-8 max-w-64 md:flex">
            <InputAddon className="pr-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </InputAddon>
            <Input placeholder="Search…" aria-label="Search" className="text-sm" />
          </InputGroup>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="ml-auto cursor-pointer rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 md:ml-0"
                aria-label="Account menu"
              >
                <Avatar>
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <p className="text-sm font-medium text-foreground">Jordan Diaz</p>
                <p className="text-xs">jordan@acme.com</p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Billing</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 p-4 lg:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">Good morning, Jordan</h2>
              <p className="text-sm text-muted-foreground">Here&apos;s what&apos;s happening across your projects.</p>
            </div>
            <Button size="sm">New project</Button>
          </div>
          <Stats />
          <ActivityTable />
        </main>
      </div>
    </div>
  );
}

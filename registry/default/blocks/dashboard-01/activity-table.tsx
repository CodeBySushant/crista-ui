"use client";

import { useMemo, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { deployments, type Status } from "@/components/blocks/dashboard-01/data";

const statusBadge: Record<Status, { label: string; variant: BadgeProps["variant"] }> = {
  ready: { label: "Ready", variant: "success" },
  building: { label: "Building", variant: "info" },
  failed: { label: "Failed", variant: "destructive" },
  queued: { label: "Queued", variant: "secondary" },
};

type Filter = "all" | Status;

export function ActivityTable() {
  const [filter, setFilter] = useState<Filter>("all");
  const rows = useMemo(() => (filter === "all" ? deployments : deployments.filter((d) => d.status === filter)), [filter]);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle>Recent deployments</CardTitle>
        <CardDescription>Across all projects in this workspace.</CardDescription>
        <CardAction>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
            <TabsList className="h-8">
              <TabsTrigger value="all" className="px-2.5 text-xs">All</TabsTrigger>
              <TabsTrigger value="ready" className="px-2.5 text-xs">Ready</TabsTrigger>
              <TabsTrigger value="failed" className="px-2.5 text-xs">Failed</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="border-y border-border text-left text-xs text-muted-foreground">
                <th scope="col" className="px-6 py-2 font-medium">Project</th>
                <th scope="col" className="px-3 py-2 font-medium">Status</th>
                <th scope="col" className="px-3 py-2 font-medium">Author</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Created</th>
                <th scope="col" className="w-12 px-6 py-2"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className="border-b border-border transition-colors last:border-0 hover:bg-accent/40">
                  <td className="px-6 py-3">
                    <p className="font-medium">{d.project}</p>
                    <p className="font-mono text-xs text-muted-foreground">{d.branch}</p>
                  </td>
                  <td className="px-3 py-3">
                    <Badge variant={statusBadge[d.status].variant} dot>
                      {statusBadge[d.status].label}
                    </Badge>
                  </td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px]">{d.initials}</AvatarFallback>
                      </Avatar>
                      {d.author}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right text-muted-foreground tabular-nums">{d.time}</td>
                  <td className="px-6 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${d.project}`}>
                          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="5" cy="12" r="1.6" />
                            <circle cx="12" cy="12" r="1.6" />
                            <circle cx="19" cy="12" r="1.6" />
                          </svg>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View logs</DropdownMenuItem>
                        <DropdownMenuItem>Redeploy</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive">Cancel deployment</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground">
                    No deployments match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

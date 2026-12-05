"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type Interval = "monthly" | "annual";

export interface Plan {
  name: string;
  description: string;
  /** price per month, in whole currency units, for each billing interval */
  price: Record<Interval, number>;
  features: string[];
  cta: string;
  href: string;
  featured?: boolean;
}

/** Edit these to match your product. Pass `plans` to override from your backend. */
const defaultPlans: Plan[] = [
  {
    name: "Starter",
    description: "For individuals and side projects.",
    price: { monthly: 0, annual: 0 },
    features: ["Up to 3 projects", "Community support", "Basic analytics"],
    cta: "Get started",
    href: "#signup",
  },
  {
    name: "Pro",
    description: "For growing teams that ship often.",
    price: { monthly: 24, annual: 19 },
    features: ["Unlimited projects", "Priority support", "Advanced analytics", "Custom domains"],
    cta: "Start free trial",
    href: "#trial",
    featured: true,
  },
  {
    name: "Enterprise",
    description: "For organizations with advanced needs.",
    price: { monthly: 79, annual: 64 },
    features: ["Everything in Pro", "SSO and SAML", "Audit logs", "Dedicated success manager"],
    cta: "Contact sales",
    href: "#sales",
  },
];

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export function Pricing01({ plans = defaultPlans, currency = "$" }: { plans?: Plan[]; currency?: string }) {
  const [interval, setInterval] = useState<Interval>("annual");

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Simple, transparent pricing</h2>
        <p className="mt-4 text-muted-foreground">Start free. Upgrade when your team is ready.</p>
        <Tabs value={interval} onValueChange={(v) => setInterval(v as Interval)} className="mt-8 items-center">
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="annual">
              Annual
              <Badge variant="success" className="px-1.5 py-0 text-[10px]">
                Save 20%
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="mt-12 grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            variant={plan.featured ? "elevated" : "default"}
            className={cn(plan.featured && "relative border-primary/50 ring-1 ring-primary/30 lg:-my-3 lg:py-9")}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {plan.featured && (
                  <Badge variant="default" className="text-[11px]">
                    Most popular
                  </Badge>
                )}
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6">
              <p className="flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-[-0.03em] tabular-nums">
                  {currency}
                  {plan.price[interval]}
                </span>
                <span className="text-sm text-muted-foreground">/ month</span>
              </p>
              <ul className="grid gap-2.5 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <Check />
                    {f}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="mt-auto">
              <Button asChild className="w-full" variant={plan.featured ? "default" : "outline"}>
                <a href={plan.href}>{plan.cta}</a>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      <p className="mt-8 text-center text-xs text-muted-foreground">
        {interval === "annual" ? "Billed annually." : "Billed monthly."} Prices exclude applicable taxes.
      </p>
    </section>
  );
}

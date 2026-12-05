import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const timestamps = {
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedAt: ts("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/* ---------- enums ---------- */
export const membershipRole = pgEnum("membership_role", ["owner", "admin", "member"]);
export const resourceAccess = pgEnum("resource_access", ["free", "pro"]);
export const resourceType = pgEnum("resource_type", ["component", "block", "template", "theme", "hook", "lib", "page"]);
export const billingInterval = pgEnum("billing_interval", ["month", "year"]);
export const subscriptionStatus = pgEnum("subscription_status", [
  "incomplete",
  "trialing",
  "active",
  "past_due",
  "canceled",
  "expired",
]);
export const paymentStatus = pgEnum("payment_status", ["pending", "succeeded", "failed", "refunded"]);
export const licenseKind = pgEnum("license_kind", ["personal", "commercial", "team"]);
export const licenseStatus = pgEnum("license_status", ["active", "revoked", "expired"]);
export const dependencyKind = pgEnum("dependency_kind", ["npm", "npm_dev", "registry"]);
export const webhookStatus = pgEnum("webhook_status", ["received", "processed", "failed"]);

/* ---------- identity (Auth.js-compatible columns) ---------- */
export const users = pgTable(
  "users",
  {
    id: id(),
    name: text("name"),
    email: text("email").notNull(),
    emailVerified: ts("email_verified"),
    image: text("image"),
    passwordHash: text("password_hash"),
    mfaEnabled: boolean("mfa_enabled").notNull().default(false),
    ...timestamps,
  },
  (t) => [uniqueIndex("users_email_lower_uq").on(sql`lower(${t.email})`)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: id(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("accounts_provider_uq").on(t.provider, t.providerAccountId),
    index("accounts_user_idx").on(t.userId),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: id(),
    sessionToken: text("session_token").notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: ts("expires").notNull(),
    ...timestamps,
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: ts("expires").notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

/* ---------- organizations ---------- */
export const organizations = pgTable("organizations", {
  id: id(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  /** every user gets a personal org so entitlements are always org-scoped */
  personal: boolean("personal").notNull().default(false),
  ...timestamps,
});

export const memberships = pgTable(
  "memberships",
  {
    id: id(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: membershipRole("role").notNull().default("member"),
    ...timestamps,
  },
  (t) => [uniqueIndex("memberships_org_user_uq").on(t.organizationId, t.userId), index("memberships_user_idx").on(t.userId)],
);

/* ---------- billing ---------- */
export const plans = pgTable("plans", {
  id: id(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  /** prices live in the DB so frontend and CLI never hardcode them */
  monthlyPriceCents: integer("monthly_price_cents").notNull(),
  annualPriceCents: integer("annual_price_cents").notNull(),
  currency: text("currency").notNull().default("usd"),
  seatLimit: integer("seat_limit"),
  includesPro: boolean("includes_pro").notNull().default(false),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  active: boolean("active").notNull().default(true),
  ...timestamps,
});

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: id(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    planId: uuid("plan_id")
      .notNull()
      .references(() => plans.id),
    status: subscriptionStatus("status").notNull(),
    interval: billingInterval("interval").notNull(),
    provider: text("provider").notNull(),
    providerSubscriptionId: text("provider_subscription_id").notNull(),
    currentPeriodStart: ts("current_period_start").notNull(),
    currentPeriodEnd: ts("current_period_end").notNull(),
    cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
    canceledAt: ts("canceled_at"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("subscriptions_provider_uq").on(t.provider, t.providerSubscriptionId),
    index("subscriptions_org_status_idx").on(t.organizationId, t.status),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: id(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    subscriptionId: uuid("subscription_id").references(() => subscriptions.id, { onDelete: "set null" }),
    provider: text("provider").notNull(),
    providerPaymentId: text("provider_payment_id").notNull(),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull(),
    status: paymentStatus("status").notNull(),
    invoiceUrl: text("invoice_url"),
    paidAt: ts("paid_at"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("payments_provider_uq").on(t.provider, t.providerPaymentId),
    index("payments_org_idx").on(t.organizationId, t.createdAt),
  ],
);

/* ---------- registry ---------- */
export const resources = pgTable(
  "resources",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    type: resourceType("type").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    access: resourceAccess("access").notNull(),
    categories: text("categories").array().notNull().default(sql`'{}'::text[]`),
    ...timestamps,
  },
  (t) => [index("resources_type_access_idx").on(t.type, t.access)],
);

/** Immutable: a DB trigger (migration 0001) rejects UPDATE/DELETE. */
export const resourceVersions = pgTable(
  "resource_versions",
  {
    id: id(),
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "restrict" }),
    version: text("version").notNull(),
    /** sha256 digest of the full registry item JSON */
    checksum: text("checksum").notNull(),
    license: text("license").notNull(),
    manifest: jsonb("manifest").notNull(),
    changelog: text("changelog"),
    publishedAt: ts("published_at").notNull().defaultNow(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("resource_versions_resource_version_uq").on(t.resourceId, t.version),
    index("resource_versions_published_idx").on(t.resourceId, t.publishedAt),
  ],
);

/** Immutable with its version. */
export const resourceFiles = pgTable(
  "resource_files",
  {
    id: id(),
    versionId: uuid("version_id")
      .notNull()
      .references(() => resourceVersions.id, { onDelete: "restrict" }),
    path: text("path").notNull(),
    target: text("target"),
    type: text("type").notNull(),
    sha256: text("sha256").notNull(),
    /** object storage key, e.g. private/button/0.1.0/ui/button.tsx */
    storageKey: text("storage_key").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("resource_files_version_path_uq").on(t.versionId, t.path)],
);

export const dependencies = pgTable(
  "dependencies",
  {
    id: id(),
    versionId: uuid("version_id")
      .notNull()
      .references(() => resourceVersions.id, { onDelete: "restrict" }),
    kind: dependencyKind("kind").notNull(),
    name: text("name").notNull(),
    range: text("range"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("dependencies_version_kind_name_uq").on(t.versionId, t.kind, t.name)],
);

/** Licenses are separate from subscriptions: a one-off template purchase grants a license without a plan. */
export const licenses = pgTable(
  "licenses",
  {
    id: id(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    /** null = covers every pro resource (granted by a plan) */
    resourceId: uuid("resource_id").references(() => resources.id, { onDelete: "restrict" }),
    subscriptionId: uuid("subscription_id").references(() => subscriptions.id, { onDelete: "set null" }),
    kind: licenseKind("kind").notNull(),
    status: licenseStatus("status").notNull().default("active"),
    grantedAt: ts("granted_at").notNull().defaultNow(),
    expiresAt: ts("expires_at"),
    ...timestamps,
  },
  (t) => [
    index("licenses_org_status_idx").on(t.organizationId, t.status),
    index("licenses_resource_idx").on(t.resourceId),
  ],
);

export const apiKeys = pgTable(
  "api_keys",
  {
    id: id(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    /** short public prefix shown in UI and used for lookup, e.g. "cu_live_ab12cd" */
    prefix: text("prefix").notNull().unique(),
    /** sha256 of the full secret; the raw secret is shown once and never stored */
    keyHash: text("key_hash").notNull(),
    scopes: text("scopes").array().notNull().default(sql`'{}'::text[]`),
    lastUsedAt: ts("last_used_at"),
    expiresAt: ts("expires_at"),
    revokedAt: ts("revoked_at"),
    ...timestamps,
  },
  (t) => [index("api_keys_org_idx").on(t.organizationId)],
);

export const projects = pgTable(
  "projects",
  {
    id: id(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("projects_org_slug_uq").on(t.organizationId, t.slug)],
);

export const installations = pgTable(
  "installations",
  {
    id: id(),
    organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "set null" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    resourceVersionId: uuid("resource_version_id")
      .notNull()
      .references(() => resourceVersions.id, { onDelete: "restrict" }),
    source: text("source").notNull().default("cli"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("installations_org_created_idx").on(t.organizationId, t.createdAt),
    index("installations_version_idx").on(t.resourceVersionId),
  ],
);

export const usageEvents = pgTable(
  "usage_events",
  {
    id: id(),
    organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    type: text("type").notNull(),
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("usage_events_org_type_created_idx").on(t.organizationId, t.type, t.createdAt)],
);

/** unique(provider, event_id) makes webhook processing idempotent */
export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: id(),
    provider: text("provider").notNull(),
    eventId: text("event_id").notNull(),
    type: text("type").notNull(),
    payload: jsonb("payload").notNull(),
    status: webhookStatus("status").notNull().default("received"),
    error: text("error"),
    processedAt: ts("processed_at"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("webhook_events_provider_event_uq").on(t.provider, t.eventId)],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "set null" }),
    actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: text("target_id"),
    ip: text("ip"),
    userAgent: text("user_agent"),
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("audit_logs_org_created_idx").on(t.organizationId, t.createdAt),
    index("audit_logs_actor_idx").on(t.actorUserId),
  ],
);

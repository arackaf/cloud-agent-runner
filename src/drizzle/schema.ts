import {
  pgTable,
  pgEnum,
  text,
  integer,
  jsonb,
  timestamp,
  bigint,
  boolean,
  json,
  index,
  foreignKey,
  primaryKey,
  unique,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const apiKeyType = pgEnum("api_key_type", ["sandbox", "harness", "github", "deployment-provider"]);
export const harnessProvider = pgEnum("harness_provider", ["codex", "anthropic"]);
export const deploymentProvider = pgEnum("deployment_provider", ["cloudflare"]);
export const sandboxType = pgEnum("sandbox_type", ["railway", "vercel"]);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text().notNull(),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: timestamp({ withTimezone: true }),
    refreshTokenExpiresAt: timestamp({ withTimezone: true }),
    scope: text(),
    password: text(),
    createdAt: timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true }).notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "account_userId_fkey",
    }).onDelete("cascade"),
    index("account_userId_idx").using("btree", table.userId.asc().nullsLast()),
  ],
);

export const apiKeys = pgTable(
  "api_keys",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull(),
    apiKeyType: apiKeyType("api_key_type").notNull(),
    name: text(),
    harnessProvider: harnessProvider("harness_provider"),
    deploymentProvider: deploymentProvider("deployment_provider"),
    value: text().notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "api_keys_user_id_fkey",
    }).onDelete("cascade"),
    index("api_keys_user_id_idx").using("btree", table.userId.asc().nullsLast()),
    check(
      "api_keys_deployment_provider_check",
      sql`((api_key_type = 'deployment-provider'::api_key_type) = (deployment_provider IS NOT NULL))`,
    ),
    check(
      "api_keys_harness_provider_check",
      sql`((api_key_type = 'harness'::api_key_type) = (harness_provider IS NOT NULL))`,
    ),
  ],
);

export const chatActivities = pgTable("chat_activities", {
  threadId: text("thread_id").primaryKey(),
  activitiesJson: jsonb("activities_json").notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const chatInterrupts = pgTable("chat_interrupts", {
  interruptId: text("interrupt_id").primaryKey(),
  runId: text("run_id").notNull(),
  threadId: text("thread_id").notNull(),
  status: text().notNull(),
  requestedAt: bigint("requested_at", { mode: "number" }).notNull(),
  resolvedAt: bigint("resolved_at", { mode: "number" }),
  payloadJson: jsonb("payload_json").notNull(),
  responseJson: jsonb("response_json"),
});

export const chatMetadata = pgTable(
  "chat_metadata",
  {
    namespace: text().notNull(),
    key: text().notNull(),
    valueJson: jsonb("value_json").notNull(),
  },
  table => [primaryKey({ columns: [table.namespace, table.key], name: "chat_metadata_pkey" })],
);

export const chatRuns = pgTable(
  "chat_runs",
  {
    runId: text("run_id").primaryKey(),
    threadId: text("thread_id").notNull(),
    status: text().notNull(),
    startedAt: bigint("started_at", { mode: "number" }).notNull(),
    finishedAt: bigint("finished_at", { mode: "number" }),
    error: text(),
    errorCode: text("error_code"),
    usageJson: jsonb("usage_json"),
    sandboxKey: text("sandbox_key"),
    detachedSince: bigint("detached_since", { mode: "number" }),
    cancelRequested: boolean("cancel_requested"),
    driverEpoch: integer("driver_epoch"),
    parentRunId: text("parent_run_id"),
    subagentRunId: text("subagent_run_id"),
    name: text(),
  },
  table => [
    index("chat_runs_parent_started").using(
      "btree",
      table.parentRunId.asc().nullsLast(),
      table.startedAt.asc().nullsLast(),
    ),
    index("chat_runs_status_detached").using(
      "btree",
      table.status.asc().nullsLast(),
      table.detachedSince.asc().nullsLast(),
    ),
    index("chat_runs_thread_started").using(
      "btree",
      table.threadId.asc().nullsLast(),
      table.startedAt.asc().nullsLast(),
    ),
  ],
);

export const chatThreads = pgTable(
  "chat_threads",
  {
    threadId: text("thread_id").primaryKey(),
    messagesJson: jsonb("messages_json").notNull(),
    updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
  },
  table => [
    index("chat_threads_thread_id").using("btree", table.threadId.asc().nullsLast()),
    index("chat_threads_updated_at").using("btree", table.updatedAt.asc().nullsLast()),
  ],
);

export const cloudflareBindings = pgTable(
  "cloudflare_bindings",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull(),
    githubRepo: integer("github_repo").notNull(),
    workerId: text("worker_id").notNull(),
  },
  table => [
    foreignKey({
      columns: [table.githubRepo],
      foreignColumns: [githubRepositories.id],
      name: "cloudflare_bindings_github_repo_fkey",
    }).onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "cloudflare_bindings_user_id_fkey",
    }).onDelete("cascade"),
  ],
);

export const githubRepositories = pgTable(
  "github_repositories",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull(),
    owner: text().notNull(),
    name: text().notNull(),
    url: text().notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "github_repositories_user_id_fkey",
    }).onDelete("cascade"),
    unique("github_repositories_user_id_owner_name_key").on(table.userId, table.owner, table.name),
  ],
);

export const railwaySetup = pgTable(
  "railway_setup",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull(),
    name: text(),
    railwayToken: text("railway_token").notNull(),
    railwayEnvironmentId: text("railway_environment_id").notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "railway_setup_user_id_fkey",
    }).onDelete("cascade"),
  ],
);

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    token: text().notNull(),
    createdAt: timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true }).notNull(),
    ipAddress: text(),
    userAgent: text(),
    userId: text().notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "session_userId_fkey",
    }).onDelete("cascade"),
    index("session_userId_idx").using("btree", table.userId.asc().nullsLast()),
    unique("session_token_key").on(table.token),
  ],
);

export const user = pgTable(
  "user",
  {
    id: text().primaryKey(),
    name: text().notNull(),
    email: text().notNull(),
    emailVerified: boolean().notNull(),
    image: text(),
    createdAt: timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  table => [unique("user_email_key").on(table.email)],
);

export const userThreadInfo = pgTable(
  "user_thread_info",
  {
    threadId: text("thread_id").primaryKey(),
    userId: text("user_id").notNull(),
    name: text(),
    sandboxType: sandboxType("sandbox_type").notNull(),
    sandboxCredentials: json("sandbox_credentials").notNull(),
    harnessProvider: harnessProvider("harness_provider").notNull(),
    harnessApiKey: text("harness_api_key").notNull(),
    githubToken: text("github_token").notNull(),
    githubRepositories: text("github_repositories").array().notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "user_thread_info_user_id_fkey",
    }).onDelete("cascade"),
  ],
);

export const vercelSetup = pgTable(
  "vercel_setup",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: text("user_id").notNull(),
    name: text(),
    vercelToken: text("vercel_token").notNull(),
    vercelTeamId: text("vercel_team_id").notNull(),
    vercelProjectId: text("vercel_project_id").notNull(),
  },
  table => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "vercel_setup_user_id_fkey",
    }).onDelete("cascade"),
  ],
);

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  table => [index("verification_identifier_idx").using("btree", table.identifier.asc().nullsLast())],
);

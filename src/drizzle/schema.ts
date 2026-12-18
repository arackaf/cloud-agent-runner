import {
  pgTable,
  text,
  jsonb,
  timestamp,
  bigint,
  boolean,
  integer,
  index,
  foreignKey,
  primaryKey,
  unique,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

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
  table => [
    primaryKey({
      columns: [table.namespace, table.key],
      name: "chat_metadata_pkey",
    }),
  ],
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

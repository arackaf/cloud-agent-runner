import { and, desc, eq, ilike } from "drizzle-orm";

import { chatThreads, userThreadInfo } from "../drizzle/schema";
import type { DB } from "./db";

const RECENT_LIMIT = 3;
const PAGE_SIZE = 20;

export type Sandbox = Awaited<ReturnType<typeof getSandboxes>>[number];

/** `page` starts at 1. */
export type SandboxesInput = { search?: string; page?: number };

const sandboxFields = {
  threadId: userThreadInfo.threadId,
  name: userThreadInfo.name,
  updatedAt: chatThreads.updatedAt,
};

/** The user's most recently updated sandboxes. Each thread has its own sandbox. */
export async function getRecentSandboxes(db: DB, userId: string) {
  return db
    .select(sandboxFields)
    .from(userThreadInfo)
    .innerJoin(chatThreads, eq(chatThreads.threadId, userThreadInfo.threadId))
    .where(eq(userThreadInfo.userId, userId))
    .orderBy(desc(chatThreads.updatedAt))
    .limit(RECENT_LIMIT);
}

/** One page of the user's sandboxes, most recently updated first, optionally only those whose name contains `search`. */
export async function getSandboxes(db: DB, userId: string, { search, page = 1 }: SandboxesInput) {
  // Escaped so that % and _ match literally
  const pattern = search && `%${search.replace(/[\\%_]/g, "\\$&")}%`;

  return (
    db
      .select(sandboxFields)
      .from(userThreadInfo)
      .innerJoin(chatThreads, eq(chatThreads.threadId, userThreadInfo.threadId))
      .where(and(eq(userThreadInfo.userId, userId), pattern ? ilike(userThreadInfo.name, pattern) : undefined))
      // threadId breaks ties, so rows can't move between pages
      .orderBy(desc(chatThreads.updatedAt), userThreadInfo.threadId)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE)
  );
}

export async function userOwnsThread(db: DB, userId: string, threadId: string) {
  const [row] = await db
    .select({ threadId: userThreadInfo.threadId })
    .from(userThreadInfo)
    .where(and(eq(userThreadInfo.threadId, threadId), eq(userThreadInfo.userId, userId)))
    .limit(1);

  return row !== undefined;
}

/**
 * Makes the user the owner of a new thread. Returns whether they own it, so false means it's someone else's.
 * `name` is only used when the thread is new.
 */
export async function claimThread(db: DB, userId: string, threadId: string, name?: string) {
  await db.insert(userThreadInfo).values({ threadId, userId, name }).onConflictDoNothing();

  return userOwnsThread(db, userId, threadId);
}

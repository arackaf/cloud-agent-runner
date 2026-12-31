import { and, desc, eq, ilike } from "drizzle-orm";

import { apiKeys, chatThreads, githubRepositories, railwaySetup, userThreadInfo } from "../drizzle/schema";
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

/** Whether the user's thread has been saved to chat_threads yet. Also false if the thread isn't theirs. */
export async function isThreadReady(db: DB, userId: string, threadId: string) {
  const [row] = await db
    .select({ threadId: chatThreads.threadId })
    .from(chatThreads)
    .innerJoin(userThreadInfo, eq(userThreadInfo.threadId, chatThreads.threadId))
    .where(and(eq(chatThreads.threadId, threadId), eq(userThreadInfo.userId, userId)))
    .limit(1);

  return row !== undefined;
}

/** Ids of the saved rows to run a new thread with. */
export type CreateThreadInput = {
  railwaySetupId: number;
  anthropicKeyId: number;
  githubKeyId: number;
  githubRepositoryId: number;
};

type RailwayCredentials = { railwayToken: string; railwayEnvironmentId: string };

/**
 * Creates a thread owned by the user, and returns its id. The credentials are copied onto the thread, so changing them
 * in setup later doesn't affect it.
 */
export async function createThread(db: DB, userId: string, input: CreateThreadInput) {
  // Matching on userId as well means another user's rows are never found
  const [[sandboxCredentials], [harnessKey], [githubKey], [repository]] = await Promise.all([
    db
      .select({ railwayToken: railwaySetup.railwayToken, railwayEnvironmentId: railwaySetup.railwayEnvironmentId })
      .from(railwaySetup)
      .where(and(eq(railwaySetup.id, input.railwaySetupId), eq(railwaySetup.userId, userId))),
    db
      .select({ value: apiKeys.value })
      .from(apiKeys)
      .where(
        and(eq(apiKeys.id, input.anthropicKeyId), eq(apiKeys.userId, userId), eq(apiKeys.harnessProvider, "anthropic")),
      ),
    db
      .select({ value: apiKeys.value })
      .from(apiKeys)
      .where(and(eq(apiKeys.id, input.githubKeyId), eq(apiKeys.userId, userId), eq(apiKeys.apiKeyType, "github"))),
    db
      .select({ url: githubRepositories.url })
      .from(githubRepositories)
      .where(and(eq(githubRepositories.id, input.githubRepositoryId), eq(githubRepositories.userId, userId))),
  ]);

  if (!sandboxCredentials || !harnessKey || !githubKey || !repository) {
    throw new Error("Sandbox credentials, harness credentials, GitHub token or repository not found");
  }

  const threadId = crypto.randomUUID();
  await db.insert(userThreadInfo).values({
    threadId,
    userId,
    sandboxType: "railway",
    sandboxCredentials: sandboxCredentials satisfies RailwayCredentials,
    harnessProvider: "anthropic",
    harnessApiKey: harnessKey.value,
    githubToken: githubKey.value,
    githubRepositories: [repository.url],
  });

  return threadId;
}

/** What to run the user's Railway thread with, or null if they don't have one with that id. Contains secrets. */
export async function getRailwayThreadConfig(db: DB, userId: string, threadId: string) {
  const [row] = await db
    .select({
      sandboxCredentials: userThreadInfo.sandboxCredentials,
      harnessApiKey: userThreadInfo.harnessApiKey,
      githubToken: userThreadInfo.githubToken,
      githubRepositories: userThreadInfo.githubRepositories,
    })
    .from(userThreadInfo)
    .where(
      and(
        eq(userThreadInfo.threadId, threadId),
        eq(userThreadInfo.userId, userId),
        eq(userThreadInfo.sandboxType, "railway"),
      ),
    )
    .limit(1);

  // Safe to cast because createThread is the only thing that writes this column
  return row ? { ...row, sandboxCredentials: row.sandboxCredentials as RailwayCredentials } : null;
}

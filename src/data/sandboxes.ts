import { desc, eq } from "drizzle-orm";

import { chatThreads, userThreadInfo } from "../drizzle/schema";
import type { DB } from "./db";

export type Sandbox = Awaited<ReturnType<typeof getSandboxes>>[number];

/** All of the user's sandboxes, most recently updated first. Each thread has its own sandbox. */
export async function getSandboxes(db: DB, userId: string) {
  return db
    .select({ threadId: userThreadInfo.threadId, name: userThreadInfo.name, updatedAt: chatThreads.updatedAt })
    .from(userThreadInfo)
    .innerJoin(chatThreads, eq(chatThreads.threadId, userThreadInfo.threadId))
    .where(eq(userThreadInfo.userId, userId))
    .orderBy(desc(chatThreads.updatedAt));
}

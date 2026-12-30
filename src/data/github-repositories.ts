import { and, eq } from "drizzle-orm";

import { githubRepositories } from "../drizzle/schema";
import type { DB } from "./db";

export type GithubRepository = Awaited<ReturnType<typeof getGithubRepositories>>[number];

/** All of the GitHub repos the user has linked. */
export async function getGithubRepositories(db: DB, userId: string) {
  return db
    .select({
      id: githubRepositories.id,
      owner: githubRepositories.owner,
      name: githubRepositories.name,
      url: githubRepositories.url,
    })
    .from(githubRepositories)
    .where(eq(githubRepositories.userId, userId))
    .orderBy(githubRepositories.owner, githubRepositories.name);
}

/** Unlinks one of the user's GitHub repos. Its cloudflare_bindings rows are deleted along with it. */
export async function deleteGithubRepository(db: DB, userId: string, id: number) {
  await db.delete(githubRepositories).where(and(eq(githubRepositories.id, id), eq(githubRepositories.userId, userId)));
}

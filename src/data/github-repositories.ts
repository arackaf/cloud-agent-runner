import { eq } from "drizzle-orm";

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

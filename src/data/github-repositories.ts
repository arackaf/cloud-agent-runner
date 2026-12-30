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

export type GithubRepositoryInput = Pick<GithubRepository, "owner" | "name" | "url">;

/** Links GitHub repos to the user, skipping any that are already linked. */
export async function linkGithubRepositories(db: DB, userId: string, repositories: GithubRepositoryInput[]) {
  await db
    .insert(githubRepositories)
    .values(repositories.map(({ owner, name, url }) => ({ userId, owner, name, url })))
    .onConflictDoNothing({ target: [githubRepositories.userId, githubRepositories.owner, githubRepositories.name] });
}

/** Unlinks one of the user's GitHub repos. Its cloudflare_bindings rows are deleted along with it. */
export async function deleteGithubRepository(db: DB, userId: string, id: number) {
  await db.delete(githubRepositories).where(and(eq(githubRepositories.id, id), eq(githubRepositories.userId, userId)));
}

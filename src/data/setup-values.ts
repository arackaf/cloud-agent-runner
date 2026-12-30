import { and, eq } from "drizzle-orm";

import { apiKeys, railwaySetup, vercelSetup } from "../drizzle/schema";
import type { DB } from "./db";

type ApiKey = typeof apiKeys.$inferSelect;

/** `id` is the existing row to update, or null to insert a new one. */
type RowInput = { id: number | null; name: string | null };

export type SetupValueInput = RowInput &
  (
    | { kind: "github"; value: string }
    | { kind: "harness"; harnessProvider: NonNullable<ApiKey["harnessProvider"]>; value: string }
    | { kind: "vercel"; vercelToken: string; vercelTeamId: string; vercelProjectId: string }
    | { kind: "railway"; railwayToken: string; railwayEnvironmentId: string }
  );

export type SetupValues = Awaited<ReturnType<typeof getSetupValues>>;

/** Everything the user has saved, oldest first. There can be several rows of any kind. */
export async function getSetupValues(db: DB, userId: string) {
  const [keys, vercel, railway] = await Promise.all([
    db.select().from(apiKeys).where(eq(apiKeys.userId, userId)).orderBy(apiKeys.id),
    db.select().from(vercelSetup).where(eq(vercelSetup.userId, userId)).orderBy(vercelSetup.id),
    db.select().from(railwaySetup).where(eq(railwaySetup.userId, userId)).orderBy(railwaySetup.id),
  ]);

  return { apiKeys: keys, vercel, railway };
}

/** The user's GitHub token, or null if they haven't saved one. */
export async function getGithubToken(db: DB, userId: string) {
  const [row] = await db
    .select({ value: apiKeys.value })
    .from(apiKeys)
    .where(and(eq(apiKeys.userId, userId), eq(apiKeys.apiKeyType, "github")))
    .orderBy(apiKeys.id)
    .limit(1);

  return row?.value ?? null;
}

/** Updates the user's row with the given id, or inserts a new row if there's no id. */
export async function saveSetupValues(db: DB, userId: string, input: SetupValueInput) {
  const { id, name } = input;

  if (input.kind === "github") {
    const { value } = input;

    if (id) {
      await db
        .update(apiKeys)
        .set({ name, value })
        .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId), eq(apiKeys.apiKeyType, "github")));
    } else {
      await db.insert(apiKeys).values({ userId, apiKeyType: "github", name, value });
    }
  } else if (input.kind === "harness") {
    const { harnessProvider, value } = input;

    if (id) {
      await db
        .update(apiKeys)
        .set({ name, value })
        .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId), eq(apiKeys.harnessProvider, harnessProvider)));
    } else {
      await db.insert(apiKeys).values({ userId, apiKeyType: "harness", harnessProvider, name, value });
    }
  } else if (input.kind === "vercel") {
    const { vercelToken, vercelTeamId, vercelProjectId } = input;
    const values = { name, vercelToken, vercelTeamId, vercelProjectId };

    if (id) {
      await db
        .update(vercelSetup)
        .set(values)
        .where(and(eq(vercelSetup.id, id), eq(vercelSetup.userId, userId)));
    } else {
      await db.insert(vercelSetup).values({ userId, ...values });
    }
  } else if (input.kind === "railway") {
    const { railwayToken, railwayEnvironmentId } = input;
    const values = { name, railwayToken, railwayEnvironmentId };

    if (id) {
      await db
        .update(railwaySetup)
        .set(values)
        .where(and(eq(railwaySetup.id, id), eq(railwaySetup.userId, userId)));
    } else {
      await db.insert(railwaySetup).values({ userId, ...values });
    }
  }
}

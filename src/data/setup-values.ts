import { and, eq } from "drizzle-orm";

import { apiKeys, railwaySetup, vercelSetup } from "../drizzle/schema";
import type { DB } from "./db";

type ApiKey = typeof apiKeys.$inferSelect;

export type SetupValueInput =
  | { kind: "github"; value: string }
  | { kind: "harness"; harnessProvider: NonNullable<ApiKey["harnessProvider"]>; value: string }
  | { kind: "vercel"; vercelToken: string; vercelTeamId: string; vercelProjectId: string }
  | { kind: "railway"; railwayToken: string; railwayEnvironmentId: string };

export type SetupValues = Awaited<ReturnType<typeof getSetupValues>>;

export async function getSetupValues(db: DB, userId: string) {
  const keys = await db.select().from(apiKeys).where(eq(apiKeys.userId, userId));
  const [vercel] = await db.select().from(vercelSetup).where(eq(vercelSetup.userId, userId)).limit(1);
  const [railway] = await db.select().from(railwaySetup).where(eq(railwaySetup.userId, userId)).limit(1);

  return { apiKeys: keys, vercel: vercel ?? null, railway: railway ?? null };
}

/** Replaces whatever is currently saved for the input's kind (and provider, for a harness). */
export async function saveSetupValues(db: DB, userId: string, input: SetupValueInput) {
  await db.transaction(async tx => {
    switch (input.kind) {
      case "github":
        await tx.delete(apiKeys).where(and(eq(apiKeys.userId, userId), eq(apiKeys.apiKeyType, "github")));
        await tx.insert(apiKeys).values({ userId, apiKeyType: "github", value: input.value });
        break;

      case "harness": {
        const { harnessProvider, value } = input;
        await tx
          .delete(apiKeys)
          .where(
            and(
              eq(apiKeys.userId, userId),
              eq(apiKeys.apiKeyType, "harness"),
              eq(apiKeys.harnessProvider, harnessProvider),
            ),
          );
        await tx.insert(apiKeys).values({ userId, apiKeyType: "harness", harnessProvider, value });
        break;
      }

      case "vercel": {
        const { vercelToken, vercelTeamId, vercelProjectId } = input;
        await tx.delete(vercelSetup).where(eq(vercelSetup.userId, userId));
        await tx.insert(vercelSetup).values({ userId, vercelToken, vercelTeamId, vercelProjectId });
        break;
      }

      case "railway": {
        const { railwayToken, railwayEnvironmentId } = input;
        await tx.delete(railwaySetup).where(eq(railwaySetup.userId, userId));
        await tx.insert(railwaySetup).values({ userId, railwayToken, railwayEnvironmentId });
        break;
      }
    }
  });
}

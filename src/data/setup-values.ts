import { and, eq } from "drizzle-orm";

import { apiKeys, railwaySetup, vercelSetup } from "../drizzle/schema";
import type { DB } from "./db";

type ApiKey = typeof apiKeys.$inferSelect;

/** `id` is the existing row to update, or null to add a new one. */
type SandboxSetupInput = { id: number | null; name: string | null };

export type SetupValueInput =
  | { kind: "github"; value: string }
  | { kind: "harness"; harnessProvider: NonNullable<ApiKey["harnessProvider"]>; value: string }
  | ({ kind: "vercel"; vercelToken: string; vercelTeamId: string; vercelProjectId: string } & SandboxSetupInput)
  | ({ kind: "railway"; railwayToken: string; railwayEnvironmentId: string } & SandboxSetupInput);

export type SetupValues = Awaited<ReturnType<typeof getSetupValues>>;

export async function getSetupValues(db: DB, userId: string) {
  const keys = await db.select().from(apiKeys).where(eq(apiKeys.userId, userId));
  const [vercel] = await db
    .select()
    .from(vercelSetup)
    .where(eq(vercelSetup.userId, userId))
    .orderBy(vercelSetup.id)
    .limit(1);
  const [railway] = await db
    .select()
    .from(railwaySetup)
    .where(eq(railwaySetup.userId, userId))
    .orderBy(railwaySetup.id)
    .limit(1);

  return { apiKeys: keys, vercel: vercel ?? null, railway: railway ?? null };
}

/**
 * GitHub and harness keys replace whatever is currently saved for that key. Vercel and Railway update the
 * user's row with the given id, or insert a new row if there's no id.
 */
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
        const { id, name, vercelToken, vercelTeamId, vercelProjectId } = input;
        const values = { name, vercelToken, vercelTeamId, vercelProjectId };

        if (id) {
          await tx
            .update(vercelSetup)
            .set(values)
            .where(and(eq(vercelSetup.id, id), eq(vercelSetup.userId, userId)));
        } else {
          await tx.insert(vercelSetup).values({ userId, ...values });
        }
        break;
      }

      case "railway": {
        const { id, name, railwayToken, railwayEnvironmentId } = input;
        const values = { name, railwayToken, railwayEnvironmentId };

        if (id) {
          await tx
            .update(railwaySetup)
            .set(values)
            .where(and(eq(railwaySetup.id, id), eq(railwaySetup.userId, userId)));
        } else {
          await tx.insert(railwaySetup).values({ userId, ...values });
        }
        break;
      }
    }
  });
}

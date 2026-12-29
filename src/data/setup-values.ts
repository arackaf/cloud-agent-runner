import { eq } from "drizzle-orm";

import { setupValues } from "../drizzle/schema";
import type { DB } from "./db";

export function getSetupValues(db: DB, userId: string) {
  return db.select().from(setupValues).where(eq(setupValues.userId, userId));
}

import { createServerFn } from "@tanstack/react-start";

import { getSandboxes } from "../data/sandboxes";
import { requireUserId } from "#/lib/server-auth";

export const getSandboxesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getSandboxes(context.db, userId);
});

export { getSandboxesQueryOptions } from "./sandboxes-query-options";

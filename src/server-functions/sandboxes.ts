import { createServerFn } from "@tanstack/react-start";

import { createThread, getRecentSandboxes, getSandboxes, type SandboxesInput } from "../data/sandboxes";
import { requireUserId } from "#/lib/server-auth";

export const getRecentSandboxesServerFn = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return getRecentSandboxes(context.db, userId);
});

function parseSandboxesInput({ search, page = 1 }: SandboxesInput): SandboxesInput {
  if (search !== undefined && typeof search !== "string") {
    throw new Error("Invalid search");
  }
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new Error("Invalid page");
  }
  return { search: search?.trim() || undefined, page };
}

export const getSandboxesServerFn = createServerFn({ method: "GET" })
  .validator(parseSandboxesInput)
  .handler(async ({ context, data }) => {
    const userId = requireUserId(context);

    return getSandboxes(context.db, userId, data);
  });

/** Creates a thread owned by the user, and returns its id. Must happen before the chat for it is opened. */
export const createThreadServerFn = createServerFn({ method: "POST" }).handler(async ({ context }) => {
  const userId = requireUserId(context);

  return createThread(context.db, userId);
});

export { getRecentSandboxesQueryOptions, getSandboxesQueryOptions } from "./sandboxes-query-options";

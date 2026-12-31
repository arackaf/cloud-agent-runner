import { createServerFn } from "@tanstack/react-start";

import {
  createThread,
  getRecentSandboxes,
  getSandboxes,
  isThreadReady,
  type CreateThreadInput,
  type SandboxesInput,
} from "../data/sandboxes";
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

function requireId(id: unknown): number {
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) {
    throw new Error("Invalid id");
  }
  return id;
}

function parseCreateThreadInput(input: CreateThreadInput): CreateThreadInput {
  return {
    railwaySetupId: requireId(input?.railwaySetupId),
    anthropicKeyId: requireId(input?.anthropicKeyId),
    githubKeyId: requireId(input?.githubKeyId),
    githubRepositoryId: requireId(input?.githubRepositoryId),
  };
}

/** Creates a thread owned by the user, and returns its id. Must happen before the chat for it is opened. */
export const createThreadServerFn = createServerFn({ method: "POST" })
  .validator(parseCreateThreadInput)
  .handler(async ({ context, data }) => {
    const userId = requireUserId(context);

    return createThread(context.db, userId, data);
  });

function parseThreadId(threadId: string): string {
  if (typeof threadId !== "string" || !threadId) {
    throw new Error("Invalid thread id");
  }
  return threadId;
}

export const isThreadReadyServerFn = createServerFn({ method: "GET" })
  .validator(parseThreadId)
  .handler(async ({ context, data: threadId }) => {
    const userId = requireUserId(context);
    const isReady = await isThreadReady(context.db, userId, threadId);

    return { isReady };
  });

export {
  getRecentSandboxesQueryOptions,
  getSandboxesQueryOptions,
  isThreadReadyQueryOptions,
} from "./sandboxes-query-options";

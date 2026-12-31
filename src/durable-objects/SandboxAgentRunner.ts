import { Pool } from "pg";
import { DurableObject } from "cloudflare:workers";

import { chat, memoryStream, resumeServerSentEventsResponse, toServerSentEventsResponse } from "@tanstack/ai";
import { claudeCodeText } from "@tanstack/ai-claude-code";
import { reconstructChat, withPersistence } from "@tanstack/ai-persistence";
import { withSandbox } from "@tanstack/ai-sandbox";

import { getDb } from "#/data/db";
import { sandboxRailway } from "#/lib/railway-sandbox";
import { createChatPersistence } from "#/data/chat-persistence";
import { getRailwayThreadConfig, isThreadReady, userOwnsThread } from "#/data/sandboxes";

const sandboxes = {
  "/railway-request": sandboxRailway,
  // "/vercel-request": sandboxVercel,
} as const;

export class SandboxAgentRunner extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
  }

  async fetch(request: Request): Promise<Response> {
    const { pathname } = new URL(request.url);
    const createSandbox = sandboxes[pathname as keyof typeof sandboxes];
    if (!createSandbox) {
      return new Response("Not found", { status: 404 });
    }

    // proxyToSandboxRequest names each object after its user, so unlike a query param, the client can't change this
    const userId = this.ctx.id.name;
    if (!userId) {
      throw new Error("SandboxAgentRunner must be addressed by user id, with idFromName");
    }

    const db = getDb(new Pool({ connectionString: this.env.HYPERDRIVE.connectionString }));

    if (request.method === "GET") {
      const durability = memoryStream(request, { firstChunkDeadlineMs: 1000 * 5 });
      if (durability.resumeFrom() !== null) {
        return resumeServerSentEventsResponse({ adapter: durability });
      }

      return reconstructChat(createChatPersistence(db), request, {
        authorize: threadId => userOwnsThread(db, userId, threadId),
      });
    }

    if (request.method === "POST") {
      // Only read here: a GET has no body, so parsing it would throw
      const { messages, threadId, runId } = (await request.json()) as any;

      const config = await getRailwayThreadConfig(db, userId, threadId);
      // Also covers threads that belong to someone else
      if (!config) {
        return new Response("Thread not found", { status: 403 });
      }

      if (!(await isThreadReady(db, userId, threadId))) {
        this.ctx.storage.kv.put(`thread-status-${threadId}`, {
          loading: true,
          expires: +new Date() + 1000 * 60 * 5, // 5 minutes
        });
      }

      const { sandboxCredentials, harnessApiKey, githubToken, githubRepositories } = config;
      const sandbox = createSandbox(
        harnessApiKey,
        githubToken,
        sandboxCredentials.railwayToken,
        sandboxCredentials.railwayEnvironmentId,
        githubRepositories[0],
      );

      const stream = chat({
        adapter: claudeCodeText("claude-opus-4-8"),
        messages,
        threadId,
        runId,
        middleware: [withPersistence(createChatPersistence(db)), withSandbox(sandbox)],
      });

      return toServerSentEventsResponse(stream, {
        durability: {
          adapter: memoryStream(request),
        },
      });
    }

    return new Response("Method not allowed", { status: 405 });
  }
}

import { and, eq } from "drizzle-orm";
import { Pool } from "pg";
import { DurableObject } from "cloudflare:workers";

import { chat, memoryStream, resumeServerSentEventsResponse, toServerSentEventsResponse } from "@tanstack/ai";
import { claudeCodeText } from "@tanstack/ai-claude-code";
import { reconstructChat, withPersistence } from "@tanstack/ai-persistence";
import { withSandbox } from "@tanstack/ai-sandbox";

import { getDb } from "#/data/db";
import { sandboxRailway } from "#/lib/railway-sandbox";
import { createChatPersistence } from "#/data/chat-persistence";
import { apiKeys, railwaySetup } from "#/drizzle/schema";
import { userOwnsThread } from "#/data/sandboxes";

const sandboxes = {
  "/railway-request": sandboxRailway,
  // "/vercel-request": sandboxVercel,
} as const;

export class SandboxAgentRunner extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
  }

  async fetch(request: Request): Promise<Response> {
    const { pathname, searchParams } = new URL(request.url);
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
      const sandboxCredentialsId = Number(searchParams.get("sandbox-credentials"));
      const ghCredentialsId = Number(searchParams.get("gh-credentials"));
      const anthropicId = Number(searchParams.get("anthropic-credentials"));

      // A missing param becomes 0, which is never a valid id
      const ids = [sandboxCredentialsId, ghCredentialsId, anthropicId];
      if (!ids.every(id => Number.isInteger(id) && id > 0)) {
        return new Response("Missing or invalid credential params", { status: 400 });
      }

      // Matching on userId as well means another user's credentials are never found
      const [[railwayCredentials], [ghCredentials], [anthropicCredentials]] = await Promise.all([
        db
          .select({ token: railwaySetup.railwayToken, environmentId: railwaySetup.railwayEnvironmentId })
          .from(railwaySetup)
          .where(and(eq(railwaySetup.id, sandboxCredentialsId), eq(railwaySetup.userId, userId))),
        db
          .select({ value: apiKeys.value })
          .from(apiKeys)
          .where(and(eq(apiKeys.id, ghCredentialsId), eq(apiKeys.userId, userId), eq(apiKeys.apiKeyType, "github"))),
        db
          .select({ value: apiKeys.value })
          .from(apiKeys)
          .where(
            and(eq(apiKeys.id, anthropicId), eq(apiKeys.userId, userId), eq(apiKeys.harnessProvider, "anthropic")),
          ),
      ]);

      if (!railwayCredentials || !ghCredentials || !anthropicCredentials) {
        return new Response("Credentials not found", { status: 403 });
      }

      const sandbox = createSandbox(
        anthropicCredentials.value,
        ghCredentials.value,
        railwayCredentials.token,
        railwayCredentials.environmentId,
      );

      const { messages, threadId, runId } = (await request.json()) as any;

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

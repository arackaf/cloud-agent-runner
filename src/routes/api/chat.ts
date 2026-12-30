import { reconstructChat } from "@tanstack/ai-persistence";
import { createFileRoute } from "@tanstack/react-router";

import { createChatPersistence } from "#/data/chat-persistence";
import { userOwnsThread } from "#/data/sandboxes";
import { requireUserId } from "#/lib/server-auth";

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      // useChat({ persistence: true }) calls this on mount, with ?threadId=, to load the saved conversation
      GET: async ({ request, context }) => {
        const userId = requireUserId(context);

        return reconstructChat(createChatPersistence(context.db), request, {
          authorize: threadId => userOwnsThread(context.db, userId, threadId),
        });
      },
    },
  },
});

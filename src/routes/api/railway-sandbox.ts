import { proxyToSandboxRequest } from "#/durable-objects/proxy";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/railway-sandbox")({
  server: {
    handlers: {
      GET: ({ request, context }) => proxyToSandboxRequest(request, context.userId!, "/railway-request"),
      POST: ({ request, context }) => proxyToSandboxRequest(request, context.userId!, "/railway-request"),
    },
  },
});

import { env } from "cloudflare:workers";

export function proxyToSandboxRequest(request: Request, userId: string, path: "/railway-request" | "/vercel-request") {
  const stub = env.SANDBOX_AGENT_RUNNER.get(env.SANDBOX_AGENT_RUNNER.idFromName(userId));
  const url = new URL(request.url);
  url.pathname = path;
  return stub.fetch(new Request(url, request));
}

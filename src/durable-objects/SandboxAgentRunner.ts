import { sandboxRailway } from "#/lib/railway-sandbox";
import { DurableObject } from "cloudflare:workers";

const sandboxes = {
  "/railway-request": sandboxRailway,
  // "/vercel-request": sandboxVercel,
} as const;

export class SandboxAgentRunner extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
  }
}

import { createCsrfMiddleware, createMiddleware, createStart } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { env } from "cloudflare:workers";
import { Pool } from "pg";
import type { ContextUser } from "./types";

import { getDb } from "./data/db";
import { createAuth } from "./lib/auth";
import { account } from "./drizzle/schema";

const globalContextMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    const pool = new Pool({
      connectionString: env.HYPERDRIVE.connectionString,
    });

    const db = getDb(pool);

    // start a db command as soon as humanly possible
    db.select().from(account).limit(1);

    const auth = createAuth(pool);

    const session = await executeAndMeasure("get session", () =>
      auth.api.getSession({
        headers: getRequestHeaders(),
      }),
    );

    const loggedIn = !!session;
    let currentUser: ContextUser | null = null;
    let userId: string | null = null;

    if (loggedIn) {
      userId = session.user.id;
      currentUser = {
        id: session.user.id,
        name: session.user.name,
        image: session.user.image,
      };
    }

    return next({
      context: {
        db,
        auth,
        loggedIn,
        user: currentUser,
        userId,
      },
    });
  } catch (error) {
    console.log({ msg: "Error in root context middleware", error });
    throw error;
  }
});

async function executeAndMeasure<T>(name: string, fn: () => Promise<T>) {
  let result: T | undefined;
  const start = performance.now();
  try {
    result = await fn();
  } catch (error: any) {
    console.log({
      msg: `Error in executeAndMeasure ${name}`,
      error: error.toString(),
    });
    throw error;
  }
  const end = performance.now();

  console.log(`${name} took ${end - start}ms`);

  return result;
}

const csrfMiddleware = createCsrfMiddleware({
  filter: ctx => ctx.handlerType === "serverFn",
});

export const errorLoggingMiddleware = createMiddleware({
  type: "request",
}).server(async ({ next }) => {
  try {
    return await next();
  } catch (err) {
    console.error("REQUEST ERROR", dumpError(err));
    throw err;
  }
});

function dumpError(err: unknown): any {
  if (err instanceof Error) {
    return {
      name: err.name,
      message: err.message,
      stack: err.stack,
      cause: dumpError(err.cause),
      keys: Object.keys(err),
      raw: String(err),
    };
  }

  return err;
}

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, globalContextMiddleware, errorLoggingMiddleware],
  functionMiddleware: [],
}));

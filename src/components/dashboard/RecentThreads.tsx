import type { FC } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { getSandboxesQueryOptions } from "#/server-functions/sandboxes";

const MAX_THREADS = 3;

export const RecentThreads: FC = () => {
  const { data: sandboxes } = useSuspenseQuery(getSandboxesQueryOptions());

  // Already sorted, most recently updated first
  const recent = sandboxes.slice(0, MAX_THREADS);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">Recent sandboxes</h2>
      {recent.length === 0 ? (
        <p className="text-sm text-muted-foreground">No threads yet.</p>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border">
          {recent.map(({ threadId, name }) => (
            <li key={threadId} className="flex items-center justify-between gap-4 px-4 py-2">
              <span className="truncate text-sm">{name || "Untitled thread"}</span>
              <Link
                to="/app/sandbox/$threadId"
                params={{ threadId }}
                className="text-sm text-blue-500 underline"
                aria-label={`Resume ${name || "untitled thread"}`}
              >
                Resume
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

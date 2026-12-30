import type { FC } from "react";
import { Link } from "@tanstack/react-router";

import type { Sandbox } from "#/data/sandboxes";

export const SandboxList: FC<{ sandboxes: Sandbox[] }> = ({ sandboxes }) => {
  if (sandboxes.length === 0) {
    return <p className="text-sm text-muted-foreground">No sandboxes yet.</p>;
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border">
      {sandboxes.map(({ threadId, name }) => (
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
  );
};

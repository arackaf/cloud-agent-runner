import type { FC } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";

import { SandboxList } from "#/components/sandboxes/SandboxList";
import { getRecentSandboxesQueryOptions } from "#/server-functions/sandboxes";

export const RecentThreads: FC = () => {
  const { data: sandboxes } = useSuspenseQuery(getRecentSandboxesQueryOptions());

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">Recent sandboxes</h2>
      <SandboxList sandboxes={sandboxes} />
    </section>
  );
};

import type { FC } from "react";
import { Link } from "@tanstack/react-router";

export const SetupIncomplete: FC = () => {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">One or more setup values are missing.</p>
      <Link to="/app/setup" className="text-blue-500 underline">
        Finish setting up your account
      </Link>
    </div>
  );
};

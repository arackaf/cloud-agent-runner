import { useState, type FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "#/components/ui/dialog";
import { getAvailableGithubRepositoriesQueryOptions } from "#/server-functions/github-repositories";

export const LinkRepositoriesDialog: FC = () => {
  return (
    <Dialog>
      <DialogTrigger render={<Button className="no-shift cursor-pointer self-start" />}>
        Link GitHub Repositories
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link GitHub Repositories</DialogTitle>
        </DialogHeader>
        <RepositoryPicker />
      </DialogContent>
    </Dialog>
  );
};

// Only mounted while the dialog is open, so that's when the repos load, and closing clears the selection
const RepositoryPicker: FC = () => {
  const { data: repositories, isError } = useQuery(getAvailableGithubRepositoriesQueryOptions());
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const toggle = (id: number, checked: boolean) => {
    setSelectedIds(current => (checked ? [...current, id] : current.filter(selectedId => selectedId !== id)));
  };

  console.log({ repositories });

  return (
    <>
      {repositories ? (
        repositories.length === 0 ? (
          <p className="text-muted-foreground">No repositories found.</p>
        ) : (
          <ul className="flex max-h-[400px] flex-col divide-y overflow-y-auto rounded-lg border">
            {repositories.map(({ id, owner, name }) => (
              <li key={id}>
                <label className="flex cursor-pointer items-center gap-3 px-4 py-2">
                  <Checkbox checked={selectedIds.includes(id)} onCheckedChange={checked => toggle(id, checked)} />
                  <span className="min-w-0 truncate">
                    {owner}/{name}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )
      ) : isError ? (
        <p role="alert" className="text-destructive">
          Couldn't load your repositories. Check your GitHub token and try again.
        </p>
      ) : (
        <LoaderCircle className="mx-auto size-6 animate-spin" aria-label="Loading" />
      )}
      <DialogFooter>
        {/* TODO: link the selected repos */}
        <Button className="no-shift cursor-pointer" disabled={selectedIds.length === 0}>
          Link
        </Button>
      </DialogFooter>
    </>
  );
};

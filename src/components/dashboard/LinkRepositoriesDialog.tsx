import { useState, type FC } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "#/components/ui/dialog";
import type { GithubRepository } from "#/data/github-repositories";
import {
  getAvailableGithubRepositoriesQueryOptions,
  getGithubRepositoriesQueryOptions,
  linkGithubRepositoriesServerFn,
} from "#/server-functions/github-repositories";

type LinkRepositoriesDialogProps = {
  /** Repos the user has already linked, which are left out of the list. */
  linkedRepositories: GithubRepository[];
};

export const LinkRepositoriesDialog: FC<LinkRepositoriesDialogProps> = ({ linkedRepositories }) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="no-shift cursor-pointer self-start" />}>
        Link GitHub Repositories
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link GitHub Repositories</DialogTitle>
        </DialogHeader>
        <RepositoryPicker linkedRepositories={linkedRepositories} onLinked={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};

// Only mounted while the dialog is open, so that's when the repos load, and closing clears the selection
const RepositoryPicker: FC<LinkRepositoriesDialogProps & { onLinked: () => void }> = ({
  linkedRepositories,
  onLinked,
}) => {
  const queryClient = useQueryClient();
  const { data, isError } = useQuery(getAvailableGithubRepositoriesQueryOptions());
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isLinking, setIsLinking] = useState(false);
  const [linkFailed, setLinkFailed] = useState(false);

  const toggle = (id: number, checked: boolean) => {
    setSelectedIds(current => (checked ? [...current, id] : current.filter(selectedId => selectedId !== id)));
  };

  const linkedNames = new Set(linkedRepositories.map(({ owner, name }) => `${owner}/${name}`));
  const repositories = data?.filter(({ owner, name }) => !linkedNames.has(`${owner}/${name}`));

  const onLink = async () => {
    const selected = (repositories ?? []).filter(({ id }) => selectedIds.includes(id));

    setIsLinking(true);
    setLinkFailed(false);

    try {
      await linkGithubRepositoriesServerFn({ data: selected.map(({ owner, name, url }) => ({ owner, name, url })) });
      // Awaited so the new repos are in the list by the time the dialog closes
      await queryClient.invalidateQueries({ queryKey: getGithubRepositoriesQueryOptions().queryKey });
      onLinked();
    } catch {
      setLinkFailed(true);
    } finally {
      setIsLinking(false);
    }
  };

  return (
    <>
      {repositories ? (
        repositories.length === 0 ? (
          <p className="text-muted-foreground">No repositories left to link.</p>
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
      {linkFailed && (
        <p role="alert" className="text-destructive">
          Couldn't link. Please try again.
        </p>
      )}
      <DialogFooter>
        <Button className="no-shift cursor-pointer" disabled={selectedIds.length === 0 || isLinking} onClick={onLink}>
          {isLinking && <LoaderCircle className="animate-spin" />}
          Link
        </Button>
      </DialogFooter>
    </>
  );
};

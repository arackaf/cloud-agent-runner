import { useState, type FC } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { LoaderCircle, Trash2 } from "lucide-react";

import { LinkRepositoriesDialog } from "#/components/dashboard/LinkRepositoriesDialog";
import { Button } from "#/components/ui/button";
import type { GithubRepository } from "#/data/github-repositories";
import {
  deleteGithubRepositoryServerFn,
  getGithubRepositoriesQueryOptions,
} from "#/server-functions/github-repositories";

export const GithubRepositories: FC = () => {
  const { data: repositories } = useSuspenseQuery(getGithubRepositoriesQueryOptions());

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-medium">GitHub repositories</h2>
      {repositories.length === 0 ? (
        <p className="text-sm text-muted-foreground">No repos have been linked.</p>
      ) : (
        <ul className="flex max-h-[400px] flex-col divide-y overflow-y-auto rounded-lg border">
          {repositories.map(repository => (
            <RepositoryRow key={repository.id} repository={repository} />
          ))}
        </ul>
      )}
      <LinkRepositoriesDialog linkedRepositories={repositories} />
    </section>
  );
};

const RepositoryRow: FC<{ repository: GithubRepository }> = ({ repository }) => {
  const queryClient = useQueryClient();
  const fullName = `${repository.owner}/${repository.name}`;

  const [isDeleting, setIsDeleting] = useState(false);
  const [isError, setIsError] = useState(false);

  const onDelete = async () => {
    setIsDeleting(true);
    setIsError(false);

    try {
      await deleteGithubRepositoryServerFn({ data: repository.id });
      // Awaited so the button stays disabled until the row is gone
      await queryClient.invalidateQueries({ queryKey: getGithubRepositoriesQueryOptions().queryKey });
    } catch {
      setIsError(true);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <li className="flex items-center justify-between gap-4 px-4 py-2">
      <div className="flex min-w-0 flex-col">
        <a
          href={repository.url}
          target="_blank"
          rel="noreferrer"
          className="truncate text-sm underline-offset-4 hover:underline"
        >
          {fullName}
        </a>
        {isError && (
          <p role="alert" className="text-sm text-destructive">
            Could not delete. Please try again.
          </p>
        )}
      </div>
      <Button
        variant="destructive"
        size="icon-sm"
        className="no-shift cursor-pointer"
        disabled={isDeleting}
        onClick={onDelete}
        aria-label={`Delete ${fullName}`}
      >
        {isDeleting ? <LoaderCircle className="animate-spin" /> : <Trash2 />}
      </Button>
    </li>
  );
};

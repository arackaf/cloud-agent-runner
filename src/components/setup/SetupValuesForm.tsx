import { useId, useState, type FC, type SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import type { SetupValueInput } from "#/data/setup-values";
import { getSetupValuesQueryOptions, saveSetupValuesServerFn } from "#/server-functions/setup-values";

const emptyDrafts = {
  value: "",
  vercelToken: "",
  vercelTeamId: "",
  vercelProjectId: "",
  railwayToken: "",
  railwayEnvironmentId: "",
};

type Drafts = typeof emptyDrafts;

type SetupField = {
  name: keyof Drafts;
  label: string;
  /** Masks the input. Defaults to true. */
  secret?: boolean;
};

type SetupValuesFormProps = {
  fields: SetupField[];
  isSaved: boolean;
  /** Builds the single input that saves every field together. */
  toInput: (values: Drafts) => SetupValueInput;
};

/** Saves its fields as one unit, so all are required. Saved values are never shown. */
export const SetupValuesForm: FC<SetupValuesFormProps> = ({ fields, isSaved, toInput }) => {
  const id = useId();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState(emptyDrafts);

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: SetupValueInput) => saveSetupValuesServerFn({ data }),
    onSuccess: () => {
      setDrafts(emptyDrafts);
      return queryClient.invalidateQueries({ queryKey: getSetupValuesQueryOptions().queryKey });
    },
  });

  const canSave = fields.every(({ name }) => drafts[name].trim());

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSave && !isPending) {
      mutate(toInput(drafts));
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={onSubmit}>
      {fields.map(({ name, label, secret = true }) => (
        <div key={name} className="flex flex-col gap-2">
          <Label htmlFor={`${id}-${name}`} className="text-foreground">
            {label}
          </Label>
          <Input
            id={`${id}-${name}`}
            type={secret ? "password" : "text"}
            autoComplete="off"
            className="text-foreground"
            placeholder={isSaved ? "Saved. Enter a new value to replace it" : undefined}
            value={drafts[name]}
            disabled={isPending}
            onChange={event => {
              const { value } = event.target;
              setDrafts(current => ({ ...current, [name]: value }));
            }}
          />
        </div>
      ))}
      {isError && (
        <p role="alert" className="text-destructive">
          Couldn't save. Please try again.
        </p>
      )}
      <Button type="submit" className="no-shift cursor-pointer self-end" disabled={!canSave || isPending}>
        {isPending && <LoaderCircle className="animate-spin" />}
        Save
      </Button>
    </form>
  );
};

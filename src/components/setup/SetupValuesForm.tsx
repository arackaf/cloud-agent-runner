import { useId, useState, type FC, type SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import type { SetupValueInput, SetupValueKey } from "#/data/setup-values";
import { getSetupValuesQueryOptions, saveSetupValuesServerFn } from "#/server-functions/setup-values";

export type SetupField = {
  label: string;
  key: SetupValueKey;
  isSaved: boolean;
  /** Masks the input. Defaults to true. */
  secret?: boolean;
};

/** Saves its fields together. Saved values are never shown; leaving a saved field blank keeps it. */
export const SetupValuesForm: FC<{ fields: SetupField[] }> = ({ fields }) => {
  const id = useId();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: SetupValueInput[]) => saveSetupValuesServerFn({ data }),
    onSuccess: () => {
      setDrafts({});
      return queryClient.invalidateQueries({ queryKey: getSetupValuesQueryOptions().queryKey });
    },
  });

  const inputs = fields.flatMap<SetupValueInput>(({ label, key }) => {
    const value = drafts[label]?.trim();
    return value ? [{ ...key, value }] : [];
  });
  const canSave = inputs.length > 0 && fields.every(field => field.isSaved || drafts[field.label]?.trim());

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSave && !isPending) {
      mutate(inputs);
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={onSubmit}>
      {fields.map(({ label, isSaved, secret = true }) => (
        <div key={label} className="flex flex-col gap-2">
          <Label htmlFor={`${id}-${label}`} className="text-foreground">
            {label}
          </Label>
          <Input
            id={`${id}-${label}`}
            type={secret ? "password" : "text"}
            autoComplete="off"
            className="text-foreground"
            placeholder={isSaved ? "Saved. Enter a new value to replace it" : undefined}
            value={drafts[label] ?? ""}
            disabled={isPending}
            onChange={event => {
              const { value } = event.target;
              setDrafts(current => ({ ...current, [label]: value }));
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

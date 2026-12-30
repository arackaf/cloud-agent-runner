import { useId, useState, type FC, type SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import { Label } from "#/components/ui/label";
import type { SetupValueInput } from "#/data/setup-values";
import { getSetupValuesQueryOptions, saveSetupValuesServerFn } from "#/server-functions/setup-values";

const emptyValues = {
  name: "",
  value: "",
  vercelToken: "",
  vercelTeamId: "",
  vercelProjectId: "",
  railwayToken: "",
  railwayEnvironmentId: "",
};

type FormValues = typeof emptyValues;

export type SetupField = {
  name: keyof FormValues;
  label: string;
  /** Masks the input. Defaults to true. */
  secret?: boolean;
  /** Can be left blank. Defaults to false. */
  optional?: boolean;
};

export type SavedRow = { id: number; name: string | null };

/** Builds the single input that saves every field together. */
export type ToInput = (values: FormValues & { id: number | null }) => SetupValueInput;

type SetupValuesFormProps = {
  /** The saved row to update, or null to insert a new one. */
  row: SavedRow | null;
  /** The fields besides name, which every form has. */
  fields: SetupField[];
  toInput: ToInput;
  onSaved?: () => void;
};

const nameField: SetupField = { name: "name", label: "Name", secret: false, optional: true };

/** Saves its fields as one unit, so all are required unless marked optional. Only a saved name is shown. */
export const SetupValuesForm: FC<SetupValuesFormProps> = ({ row, fields, toInput, onSaved }) => {
  const id = useId();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Partial<FormValues>>({});
  const values: FormValues = { ...emptyValues, name: row?.name ?? "", ...drafts };

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: SetupValueInput) => saveSetupValuesServerFn({ data }),
    onSuccess: async () => {
      // Refetch first, so the form has the saved row's id and values before it can be submitted again
      await queryClient.invalidateQueries({ queryKey: getSetupValuesQueryOptions().queryKey });
      setDrafts({});
      onSaved?.();
    },
  });

  const canSave = fields.every(({ name, optional }) => optional || values[name].trim());

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSave && !isPending) {
      mutate(toInput({ ...values, id: row?.id ?? null }));
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={onSubmit}>
      {[nameField, ...fields].map(({ name, label, secret = true, optional = false }) => (
        <div key={name} className="flex flex-col gap-2">
          <Label htmlFor={`${id}-${name}`} className="text-foreground">
            {label}
            {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
          </Label>
          <Input
            id={`${id}-${name}`}
            type={secret ? "password" : "text"}
            autoComplete="off"
            className="text-foreground"
            placeholder={row && !optional ? "Saved. Enter a new value to replace it" : undefined}
            value={values[name]}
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

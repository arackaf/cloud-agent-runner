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

type SetupField = {
  name: keyof FormValues;
  label: string;
  /** Masks the input. Defaults to true. */
  secret?: boolean;
  /** Can be left blank. Defaults to false. */
  optional?: boolean;
};

type SetupValuesFormProps = {
  fields: SetupField[];
  isSaved: boolean;
  /** Prefills fields that are safe to show. Don't pass secrets. */
  savedValues?: Partial<FormValues>;
  /** Builds the single input that saves every field together. */
  toInput: (values: FormValues) => SetupValueInput;
};

/** Saves its fields as one unit, so all are required unless marked optional. */
export const SetupValuesForm: FC<SetupValuesFormProps> = ({ fields, isSaved, savedValues, toInput }) => {
  const id = useId();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Partial<FormValues>>({});
  const values: FormValues = { ...emptyValues, ...savedValues, ...drafts };

  const { mutate, isPending, isError } = useMutation({
    mutationFn: (data: SetupValueInput) => saveSetupValuesServerFn({ data }),
    onSuccess: async () => {
      // Refetch first, so the form has the saved row's id and values before it can be submitted again
      await queryClient.invalidateQueries({ queryKey: getSetupValuesQueryOptions().queryKey });
      setDrafts({});
    },
  });

  const canSave = fields.every(({ name, optional }) => optional || values[name].trim());

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canSave && !isPending) {
      mutate(toInput(values));
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={onSubmit}>
      {fields.map(({ name, label, secret = true, optional = false }) => (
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
            placeholder={isSaved && !optional ? "Saved. Enter a new value to replace it" : undefined}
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

import { useState, type FC } from "react";
import { Plus } from "lucide-react";

import { Button } from "#/components/ui/button";
import { SetupValuesForm, type SavedRow, type SetupField, type ToInput } from "#/components/setup/SetupValuesForm";

type SetupValuesListProps = {
  rows: SavedRow[];
  fields: SetupField[];
  toInput: ToInput;
};

/** One form per saved row, plus a blank one to add the first row or another. */
export const SetupValuesList: FC<SetupValuesListProps> = ({ rows, fields, toInput }) => {
  const [isAdding, setIsAdding] = useState(false);
  const hasRows = rows.length > 0;

  return (
    <div className="flex flex-col gap-4">
      {rows.map(row => (
        <div key={row.id} className="border-b pb-4">
          <SetupValuesForm row={row} fields={fields} toInput={toInput} />
        </div>
      ))}
      {(isAdding || !hasRows) && (
        <SetupValuesForm row={null} fields={fields} toInput={toInput} onSaved={() => setIsAdding(false)} />
      )}
      {hasRows && (
        <Button
          variant="outline"
          className="no-shift cursor-pointer self-start"
          onClick={() => setIsAdding(current => !current)}
        >
          {isAdding ? (
            "Cancel"
          ) : (
            <>
              <Plus />
              Add another
            </>
          )}
        </Button>
      )}
    </div>
  );
};

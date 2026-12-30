import type { FC, ReactNode } from "react";
import { Check, ChevronDown, X } from "lucide-react";

import { InstructionsDialog } from "#/components/setup/InstructionsDialog";
import { Button } from "#/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/ui/collapsible";

type SetupSectionProps = {
  title: string;
  description: string;
  isSetUp: boolean;
  children: ReactNode;
  /** Shown in a dialog behind an info icon. No icon if omitted. */
  instructions?: ReactNode;
};

export const SetupSection: FC<SetupSectionProps> = ({ title, description, isSetUp, instructions, children }) => {
  return (
    <Collapsible>
      <CollapsibleTrigger
        render={<Button variant="outline" className="group w-full justify-between no-shift cursor-pointer" />}
      >
        <span className="flex items-center gap-2">
          {isSetUp ? (
            <Check className="text-green-500" role="img" aria-label="Set up" />
          ) : (
            <X className="text-red-500" role="img" aria-label="Not set up" />
          )}
          {title}
        </span>
        <ChevronDown className="transition-transform group-aria-expanded:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="text-sm text-muted-foreground animate-collapse">
        {/* Padding keeps focus rings from being clipped by the collapse animation's overflow-hidden */}
        <div className="flex flex-col gap-4 px-1 pt-4 pb-1">
          <div className="flex items-center justify-between gap-2">
            <p>{description}</p>
            {instructions && <InstructionsDialog title={title} content={instructions} />}
          </div>
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

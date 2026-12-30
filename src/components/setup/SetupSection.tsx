import type { FC, ReactNode } from "react";
import { Check, ChevronDown, Info, X } from "lucide-react";

import { Button } from "#/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog";

type SetupSectionProps = {
  title: string;
  description: string;
  isSetUp: boolean;
  children: ReactNode;
  instructions: ReactNode;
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
            <InstructionsDialog title={title} content={instructions} />
          </div>
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const InstructionsDialog: FC<{ title: string; content: ReactNode }> = ({ title, content }) => {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="no-shift cursor-pointer"
            aria-label={`${title} instructions`}
          />
        }
      >
        <Info />
      </DialogTrigger>
      <DialogContent className="max-h-[80vh] overflow-y-auto max-w-[min(700px,95vw)] sm:max-w-[min(700px,95vw)]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {/* TODO: real instructions */}
          <DialogDescription>{content}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

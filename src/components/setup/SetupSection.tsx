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
};

export const SetupSection: FC<SetupSectionProps> = ({ title, description, isSetUp, children }) => {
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
          <div className="flex items-start justify-between gap-2">
            <p>{description}</p>
            <InstructionsDialog title={title} />
          </div>
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};

const InstructionsDialog: FC<{ title: string }> = ({ title }) => {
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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {/* TODO: real instructions */}
          <DialogDescription>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et
            dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex
            ea commodo consequat.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

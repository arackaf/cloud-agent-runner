import type { FC, ReactNode } from "react";
import { Info } from "lucide-react";

import { Button } from "#/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog";

export const InstructionsDialog: FC<{ title: string; content: ReactNode }> = ({ title, content }) => {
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
          <DialogDescription>{content}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

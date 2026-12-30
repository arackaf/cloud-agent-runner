import type { FC } from "react";

import { Button } from "#/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "#/components/ui/dialog";

export const LinkRepositoriesDialog: FC = () => {
  return (
    <Dialog>
      <DialogTrigger render={<Button className="no-shift cursor-pointer self-start" />}>
        Link GitHub Repositories
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link GitHub Repositories</DialogTitle>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
};

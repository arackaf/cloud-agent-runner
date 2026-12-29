import { Button } from "#/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "#/components/ui/collapsible";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";

export const Route = createFileRoute("/ui-test")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="mx-auto max-w-md p-8">
      <Collapsible>
        <CollapsibleTrigger render={<Button variant="outline" className="group w-full justify-between" />}>
          Hello World
          <ChevronDown className="transition-transform group-aria-expanded:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 text-sm text-muted-foreground">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore
          magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
          consequat.
        </CollapsibleContent>
      </Collapsible>
    </main>
  );
}

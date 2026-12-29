import type { ComponentProps, FC, PropsWithChildren } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";

import { Button } from "#/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "#/components/ui/navigation-menu";

export const NavBar: FC<PropsWithChildren> = ({ children }) => {
  return (
    <header className="border-b px-4 py-2">
      <NavigationMenu>
        <NavigationMenuList className="gap-1">{children}</NavigationMenuList>
      </NavigationMenu>
    </header>
  );
};

export const NavBarLink: FC<PropsWithChildren<{ to: LinkProps["to"] }>> = ({ to, children }) => {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink className="h-8 px-2.5 font-medium data-[status=active]:bg-muted" render={<Link to={to} />}>
        {children}
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
};

export const NavBarButton: FC<ComponentProps<typeof Button>> = props => {
  return (
    <NavigationMenuItem>
      <Button type="button" variant="ghost" {...props} />
    </NavigationMenuItem>
  );
};

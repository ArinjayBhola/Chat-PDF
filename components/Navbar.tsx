import Link from "next/link";
import { Button } from "./ui/button";
import UserMenu from "./UserMenu";
import { LuFileText } from "react-icons/lu";
import { ShieldCheck } from "lucide-react";
import { hasAdminAccess } from "@/lib/admin-policy";

import { User } from "next-auth";

type NavbarProps = {
  isAuth: boolean;
  user?: User;
  hideSettingsButton?: boolean;
};

export default function Navbar({ isAuth, user, hideSettingsButton }: NavbarProps) {
  const canOpenAdmin = hasAdminAccess(user ? { id: user.id, email: user.email } : undefined, process.env.ADMIN_EMAILS || "");

  return (
    <nav className="glass-nav sticky top-0 z-50 border-b border-border">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg transition-transform duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <LuFileText className="h-[18px] w-[18px]" />
          </span>
          <span className="select-none text-base font-semibold tracking-tight text-foreground sm:text-lg">
            Docs<span className="text-primary">Chat</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center justify-end gap-2">
        {isAuth ? (
          <>
            <Link href="/chat">
              <Button className="hidden text-sm font-semibold sm:inline-flex">Go to Chats</Button>
            </Link>
            {hideSettingsButton ? (
              <Link href="/">
                <Button
                  variant="ghost"
                  className="hidden text-sm font-semibold sm:inline-flex">
                  Home
                </Button>
              </Link>
            ) : (
              <Link href="/settings">
                <Button
                  variant="outline"
                  className="hidden text-sm font-semibold sm:inline-flex">
                  Settings
                </Button>
              </Link>
            )}
            {canOpenAdmin && (
              <Link href="/admin">
                <Button variant="outline" className="gap-2 text-sm font-semibold">
                  <ShieldCheck className="size-4" />
                  Admin
                </Button>
              </Link>
            )}
            <UserMenu user={user!} />
          </>
        ) : (
          <Link href="/sign-in">
            <Button className="text-sm font-semibold">Sign In</Button>
          </Link>
        )}
        </div>
      </div>
    </nav>
  );
}

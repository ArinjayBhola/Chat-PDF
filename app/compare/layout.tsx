// UI REDESIGN
import ChatSidebar from "@/components/ChatSidebar";
import { db } from "@/lib/db";
import { chats } from "@/lib/db/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import React from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { FaBars } from "react-icons/fa";
import UserMenu from "@/components/UserMenu";
import { checkSubscriptionForUser } from "@/lib/subscription";
import ThemeToggle from "@/components/ThemeToggle";

type Props = {
  children: React.ReactNode;
};

const CompareLayout = async ({ children }: Props) => {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return redirect("/sign-in");
  }

  const [_chats, isPro] = await Promise.all([
    db
      .select({ id: chats.id, fileName: chats.fileName, folderId: chats.folderId, isPinned: chats.isPinned })
      .from(chats)
      .where(eq(chats.userId, session.user.id))
      .orderBy(desc(chats.createdAt)),
    checkSubscriptionForUser(session.user.id),
  ]);

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-background text-foreground md:flex-row">
      <div className="glass-nav z-20 flex shrink-0 items-center justify-between border-b border-border p-4 pt-[max(env(safe-area-inset-top),1rem)] md:hidden">
        <div className="flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden">
                <FaBars className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="p-0 w-[280px]">
              <ChatSidebar
                chats={_chats}
                isPro={isPro}
                className="border-none"
              />
            </SheetContent>
          </Sheet>
          <h1 className="text-lg font-bold tracking-tight text-foreground">
            <span className="text-primary">Docs</span>Chat.ai
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle variant="sidebar" />
          <UserMenu user={session.user} />
        </div>
      </div>

      <div className="h-full flex-shrink-0 hidden md:block transition-all duration-300 ease-in-out">
        <ChatSidebar
          chats={_chats}
          isPro={isPro}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
};

export default CompareLayout;

// UI REDESIGN
import ChatSidebar from "@/components/ChatSidebar";
import { db } from "@/lib/db";
import { chats } from "@/lib/db/schema";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import React from "react";
import MobileNav from "@/components/MobileNav";
import UserMenu from "@/components/UserMenu";
import { checkSubscriptionForUser } from "@/lib/subscription";
import ThemeToggle from "@/components/ThemeToggle";
import { ChatWorkspaceProvider } from "@/components/providers/ChatWorkspaceContext";

type Props = {
  children: React.ReactNode;
};

const ChatLayout = async ({ children }: Props) => {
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
    <ChatWorkspaceProvider value={{ isPro, chatCount: _chats.length }}>
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-background text-foreground md:flex-row">
      <div className="glass-nav z-20 flex shrink-0 items-center justify-between border-b border-border p-4 pt-[max(env(safe-area-inset-top),1rem)] md:hidden">
        <div className="flex items-center gap-3">
          <MobileNav chats={_chats} isPro={isPro} />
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
    </ChatWorkspaceProvider>
  );
};

export default ChatLayout;

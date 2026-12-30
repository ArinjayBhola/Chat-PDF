import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { chats, userSubscriptions } from "@/lib/db/schema";
import { users, accounts } from "@/lib/db/auth-schema";
import { and, eq } from "drizzle-orm";
import SettingsClient from "@/components/SettingsClient";
import { isSubscriptionActive } from "@/lib/subscription";

import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LuLibrary } from "react-icons/lu";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email || !session.user.id) {
    return redirect("/sign-in");
  }

  const [subData, userRow, googleAccount, userChats] = await Promise.all([
    db.select({
      dodoPaymentId: userSubscriptions.dodoPaymentId,
      dodoSubscriptionId: userSubscriptions.dodoSubscriptionId,
      subscriptionEndDate: userSubscriptions.subscriptionEndDate,
      status: userSubscriptions.status,
    }).from(userSubscriptions).where(eq(userSubscriptions.userId, session.user.id)).limit(1),
    db.select({ password: users.password }).from(users).where(eq(users.id, session.user.id)).limit(1),
    db.select({ userId: accounts.userId }).from(accounts).where(and(eq(accounts.userId, session.user.id), eq(accounts.provider, "google"))).limit(1),
    db.select({ id: chats.id }).from(chats).where(eq(chats.userId, session.user.id)),
  ]);
  const isPro = isSubscriptionActive(subData[0]);
  const expiryDate = subData[0]?.subscriptionEndDate || null;
  const hasPassword = !!userRow[0]?.password;
  const hasGoogle = googleAccount.length > 0;
  const isAuth = !!session?.user;

  return (
    <div className="relative isolate min-h-screen bg-background text-foreground animate-in fade-in duration-1000">
      <Navbar isAuth={isAuth} user={session?.user} hideSettingsButton={true} />

      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="app-eyebrow">Your workspace</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">Manage your account, interface, appearance, and subscription.</p>
          </div>
          <Link href="/library" className="shrink-0">
            <Button variant="outline" className="gap-2">
              <LuLibrary className="h-4 w-4" />
              Open Library
            </Button>
          </Link>
        </header>
        <SettingsClient
          email={session.user.email}
          isPro={isPro}
          expiryDate={expiryDate}
          chatCount={userChats.length}
          hasPassword={hasPassword}
          hasGoogle={hasGoogle}
        />
      </div>
    </div>
  );
}

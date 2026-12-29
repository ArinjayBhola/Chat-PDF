// UI REDESIGN
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import FileUpload from "@/components/FileUpload";
import { MdLogin } from "react-icons/md";
import { FaGithub } from "react-icons/fa";
import { checkSubscriptionForUser } from "@/lib/subscription";
import UpgradeButton from "@/components/UpgradeButton";
import PricingSection from "@/components/PricingSection";
import PaymentSuccessHandler from "@/components/PaymentSuccessHandler";
import { db } from "@/lib/db";
import { chats } from "@/lib/db/schema";
import { count, eq } from "drizzle-orm";
import Navbar from "@/components/Navbar";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getServerSession(authOptions);
  const isAuth = !!session?.user;

  const resolvedSearchParams = await searchParams;
  const paymentStatus = resolvedSearchParams.payment as string | undefined;

  let isPro = false;
  let chatCount = 0;
  if (session?.user?.id) {
    const [subscriptionStatus, countResult] = await Promise.all([
      checkSubscriptionForUser(session.user.id),
      db.select({ total: count() }).from(chats).where(eq(chats.userId, session.user.id)),
    ]);
    isPro = subscriptionStatus;
    chatCount = countResult[0]?.total ?? 0;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground animate-in fade-in duration-500">
      {paymentStatus && (
        <PaymentSuccessHandler paymentStatus={paymentStatus} />
      )}

      <Navbar isAuth={isAuth} user={session?.user} />

      <main className="mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:px-12">
        <div className={`grid items-center gap-14 lg:gap-20 ${isAuth ? "lg:grid-cols-1" : "lg:grid-cols-[0.95fr_1.05fr]"}`}>
          <div className={isAuth ? "mx-auto w-full max-w-5xl" : "max-w-2xl"}>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              A clearer way to work with documents
            </div>
            <h1 className="text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-7xl">
              Your documents,
              <br />
              <span className="text-muted-foreground">in conversation.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Bring your files into one focused workspace. Ask questions, compare material, and keep the source close as you work.
            </p>

          {!isAuth && (
            <div className="mt-10 flex items-center justify-center">
              <Link href="/sign-up">
                <Button className="h-12 rounded-xl px-6 text-sm font-semibold shadow-sm">
                  Start with your documents <MdLogin className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}

          {isAuth && (
            <div className="mt-10 w-full max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="glass-surface relative overflow-hidden rounded-2xl p-5 sm:p-7">
                <div className="mb-6 grid min-w-0 gap-4 border-b border-border pb-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center">
                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <p className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${isPro ? "bg-green-500/10 text-green-600 dark:text-green-500" : "bg-primary/10 text-primary"}`}>
                      {isPro ? "Pro Plan" : "Free Plan"}
                    </p>
                    <span className="min-w-0 text-sm font-semibold text-muted-foreground">
                      {isPro ? "Unlimited uploads" : `${chatCount}/3 free uploads used`}
                    </span>
                  </div>
                  <div className={`grid min-w-0 grid-cols-1 gap-2 ${isPro ? "sm:grid-cols-1" : "sm:grid-cols-2"}`}>
                    {!isPro && <div className="min-w-0"><UpgradeButton isPro={isPro} /></div>}
                    <Link href="/chat" className="block min-w-0">
                      <Button variant="secondary" className="w-full">
                        Go to Chats
                      </Button>
                    </Link>
                  </div>
                </div>

                <h2 className="mb-4 text-left text-lg font-bold">Upload a document</h2>

                <FileUpload
                  isPro={isPro}
                  chatCount={chatCount}
                />
              </div>
            </div>
          )}
          </div>

          {!isAuth && <div className="relative mx-auto w-full max-w-2xl lg:mx-0">
            <div className="glass-surface overflow-hidden rounded-2xl shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-xs font-semibold">D</span><div><p className="text-xs font-semibold">Research notes.pdf</p><p className="text-[11px] text-muted-foreground">Document conversation</p></div></div>
                <span className="rounded-md border border-border px-2 py-1 text-[10px] text-muted-foreground">Preview</span>
              </div>
              <div className="space-y-5 p-5 sm:p-7">
                <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-md bg-secondary px-4 py-3 text-sm leading-6">Can you help me make sense of this document?</div>
                <div className="flex gap-3"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border text-[10px] font-semibold">DC</span><div className="space-y-2 text-sm leading-6"><p className="font-medium">Start with the question you have.</p><p className="text-muted-foreground">DocChat keeps the conversation alongside your files, so you can explore the material without losing your place.</p><div className="mt-4 rounded-xl border border-border bg-background/70 p-3"><div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Source context</div><div className="h-2 w-4/5 rounded-full bg-muted"/><div className="mt-2 h-2 w-3/5 rounded-full bg-muted"/></div></div></div>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-background/80 px-3 py-3 text-xs text-muted-foreground"><span className="min-w-0 flex-1">Ask about your document…</span><span className="rounded-lg bg-primary px-3 py-2 text-[10px] font-medium text-primary-foreground">Send</span></div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between px-1 text-[11px] text-muted-foreground"><span>Files stay at the center of your work.</span><span>Chat · Compare · Organize</span></div>
          </div>}
        </div>
      </main>

      <section aria-labelledby="workflow-title" className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-12">
        <div className="border-t border-border pt-10 sm:pt-14">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">A workspace that follows your thinking</p><h2 id="workflow-title" className="mt-2 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">From the first question to the next useful connection.</h2></div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">Keep your documents, conversations, and comparisons within reach as you work.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Link href="/chat" className="group glass-surface rounded-2xl p-5 transition-colors hover:bg-accent/50"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold">01</span><h3 className="mt-5 font-semibold">Ask with context</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Explore a document in conversation and keep its source nearby.</p><span className="mt-4 inline-block text-xs font-semibold text-muted-foreground group-hover:text-foreground">Open chats →</span></Link>
            <Link href="/library" className="group glass-surface rounded-2xl p-5 transition-colors hover:bg-accent/50"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold">02</span><h3 className="mt-5 font-semibold">Return to your library</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Find the documents you have already added and reopen their conversations.</p><span className="mt-4 inline-block text-xs font-semibold text-muted-foreground group-hover:text-foreground">View library →</span></Link>
            <Link href="/chat" className="group glass-surface rounded-2xl p-5 transition-colors hover:bg-accent/50"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-semibold">03</span><h3 className="mt-5 font-semibold">See documents side by side</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Use the workspace comparison flow to bring multiple documents into view.</p><span className="mt-4 inline-block text-xs font-semibold text-muted-foreground group-hover:text-foreground">Go to workspace →</span></Link>
          </div>
        </div>
      </section>

      {isAuth && !isPro && <div className="border-t border-border bg-muted/30"><PricingSection isPro={isPro} /></div>}

      <footer className="mt-16 border-t border-border bg-sidebar/50 py-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 text-sm font-medium text-muted-foreground sm:px-8 lg:px-12">
          <Link target="_blank" href="https://github.com/ArinjayBhola/Chat-PDF" className="flex items-center gap-2 hover:text-foreground transition-colors">
            <FaGithub className="w-5 h-5" />
            GitHub
          </Link>
        </div>
      </footer>
    </div>
  );
}

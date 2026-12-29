import Link from "next/link";
import type { ReactNode } from "react";
import { LuFileText, LuMessageSquareText, LuSparkles } from "react-icons/lu";

function Brand() {
  return (
    <Link href="/" className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <LuFileText className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <span className="text-lg font-semibold tracking-tight text-foreground">DocsChat</span>
    </Link>
  );
}

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <aside className="relative hidden min-h-dvh flex-col justify-between overflow-hidden border-r border-border bg-secondary/35 p-10 xl:p-14 lg:flex">
        <Brand />

        <div className="mx-auto w-full max-w-lg py-10">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
            <LuSparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Your document workspace
          </p>
          <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">A clearer way to work with documents.</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">Bring your files into one focused workspace. Ask questions, compare material, and keep the source close as you work.</p>

          <div aria-hidden="true" className="mt-10 rounded-2xl border border-border bg-card/85 p-4 shadow-sm backdrop-blur-sm sm:p-5">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><LuFileText className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><div className="h-3 w-36 max-w-full rounded-full bg-foreground/10" /><div className="mt-2 h-2.5 w-24 rounded-full bg-muted" /></div>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <div className="mt-4 flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground"><LuMessageSquareText className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1 rounded-xl border border-border bg-background p-3">
                <p className="text-xs font-medium text-foreground">Ask from the source</p>
                <div className="mt-3 space-y-2"><div className="h-2 w-full rounded-full bg-muted" /><div className="h-2 w-4/5 rounded-full bg-muted" /><div className="h-2 w-3/5 rounded-full bg-muted" /></div>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">A quieter way to work with documents.</p>
      </aside>

      <section className="flex min-h-dvh flex-col items-center justify-center px-3 py-3 sm:px-8 sm:py-6 lg:px-10">
        <div className="mb-3 w-full max-w-[440px] lg:hidden"><Brand /></div>
        <div className="glass-surface w-full max-w-[440px] rounded-2xl border border-border p-4 shadow-lg sm:rounded-3xl sm:p-7">
          {children}
        </div>
      </section>
    </main>
  );
}

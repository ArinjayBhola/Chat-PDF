type RouteLoadingProps = {
  variant?: "page" | "workspace" | "compare" | "admin";
};

export default function RouteLoading({ variant = "page" }: RouteLoadingProps) {
  if (variant === "workspace") {
    return (
      <div className="skeleton-group flex h-full min-h-0 flex-1 flex-col bg-background" aria-busy="true">
        <p role="status" className="sr-only">Loading workspace</p>
        <div className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-border bg-card/70 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-xl border border-border bg-secondary" />
            <div className="min-w-0 space-y-2">
              <div className="h-4 w-40 max-w-[45vw] animate-pulse rounded bg-muted" />
              <div className="h-2.5 w-24 animate-pulse rounded bg-muted/70" />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {[0, 1, 2, 3].map((item) => <div key={item} className="h-8 w-8 animate-pulse rounded-lg bg-muted sm:w-16" />)}
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
            <div className="ml-auto flex w-fit max-w-[82%] items-center gap-3 rounded-2xl rounded-br-md border border-border bg-secondary/80 px-4 py-3 sm:max-w-[65%]">
              <div className="h-2.5 w-36 max-w-[40vw] animate-pulse rounded bg-muted-foreground/20" />
              <div className="h-2.5 w-16 animate-pulse rounded bg-muted-foreground/15" />
            </div>
            <div className="flex gap-3 sm:gap-4">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl border border-border bg-secondary" />
              <div className="min-w-0 flex-1 space-y-3 pt-1">
                <div className="h-3 w-16 animate-pulse rounded bg-primary/20" />
                <div className="space-y-2.5">
                  <div className="h-3 w-full max-w-3xl animate-pulse rounded bg-muted" />
                  <div className="h-3 w-[92%] max-w-2xl animate-pulse rounded bg-muted/80" />
                  <div className="h-3 w-[68%] max-w-xl animate-pulse rounded bg-muted/60" />
                </div>
                <div className="mt-4 rounded-xl border border-border bg-card p-4">
                  <div className="mb-3 h-3 w-28 animate-pulse rounded bg-muted" />
                  <div className="space-y-2.5">
                    <div className="h-2.5 w-full max-w-2xl animate-pulse rounded bg-muted/80" />
                    <div className="h-2.5 w-4/5 max-w-xl animate-pulse rounded bg-muted/60" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="shrink-0 border-t border-border bg-card/70 px-4 py-4 sm:px-6">
          <div className="mx-auto flex min-h-14 w-full max-w-4xl items-center gap-3 rounded-2xl border border-border bg-background px-4 shadow-sm">
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-muted" />
            <div className="h-3 flex-1 animate-pulse rounded bg-muted/80" />
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-muted" />
          </div>
          <div className="mx-auto mt-2 h-2 w-24 animate-pulse rounded bg-muted/60" />
        </div>
      </div>
    );
  }

  if (variant === "compare") {
    return (
      <div className="skeleton-group flex h-full min-h-0 flex-1 flex-col bg-background" aria-busy="true">
        <p role="status" className="sr-only">Loading comparison</p>
        <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-border bg-card/70 px-4 sm:px-6">
          <div className="h-10 w-10 animate-pulse rounded-xl border border-border bg-secondary" />
          <div className="space-y-2"><div className="h-4 w-44 animate-pulse rounded bg-muted" /><div className="h-2.5 w-24 animate-pulse rounded bg-muted/70" /></div>
        </div>
        <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-2 border-b border-border bg-muted/20 px-4 py-2 sm:px-6">
          {[0, 1].map((item) => <div key={item} className="h-7 w-36 max-w-[42vw] animate-pulse rounded-full border border-border bg-card" />)}
          <div className="h-7 w-14 animate-pulse rounded-full border border-dashed border-border bg-card/70" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto w-full max-w-4xl space-y-6">
            <div className="ml-auto h-10 w-1/2 max-w-sm animate-pulse rounded-2xl border border-border bg-secondary/70" />
            <div className="grid gap-4 md:grid-cols-2">
              {[0, 1].map((item) => <div key={item} className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="mb-4 h-3 w-24 animate-pulse rounded bg-primary/20" /><div className="space-y-3"><div className="h-3 w-full animate-pulse rounded bg-muted" /><div className="h-3 w-[88%] animate-pulse rounded bg-muted/80" /><div className="h-3 w-[65%] animate-pulse rounded bg-muted/60" /></div><div className="mt-5 rounded-xl border border-border bg-background p-3"><div className="mb-3 h-2.5 w-20 animate-pulse rounded bg-muted" /><div className="space-y-2"><div className="h-2.5 w-full animate-pulse rounded bg-muted/70" /><div className="h-2.5 w-3/4 animate-pulse rounded bg-muted/50" /></div></div></div>)}
            </div>
          </div>
        </div>
        <div className="shrink-0 border-t border-border bg-card/70 px-4 py-4 sm:px-6"><div className="mx-auto flex min-h-14 w-full max-w-4xl items-center gap-3 rounded-2xl border border-border bg-background px-4 shadow-sm"><div className="h-8 w-8 animate-pulse rounded-full bg-muted" /><div className="h-3 flex-1 animate-pulse rounded bg-muted/80" /><div className="h-8 w-8 animate-pulse rounded-full bg-muted" /></div></div>
      </div>
    );
  }

  if (variant === "admin") {
    return (
      <div className="skeleton-group space-y-6" aria-busy="true">
        <p role="status" className="sr-only">Loading administration</p>
        <div className="space-y-3 border-b border-border pb-5">
          <div className="h-7 w-52 animate-pulse rounded bg-muted" />
          <div className="h-3 w-80 max-w-full animate-pulse rounded bg-muted/70" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-4 h-9 w-9 animate-pulse rounded-xl bg-secondary" />
              <div className="h-7 w-20 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-3 w-28 animate-pulse rounded bg-muted/70" />
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border p-4">
            <div className="h-4 w-36 animate-pulse rounded bg-muted" />
            <div className="h-8 w-28 animate-pulse rounded-lg bg-muted/70" />
          </div>
          {[0, 1, 2, 3].map((item) => <div key={item} className="flex items-center gap-4 border-b border-border/70 p-4 last:border-0"><div className="h-8 w-8 animate-pulse rounded-full bg-muted" /><div className="h-3 flex-1 animate-pulse rounded bg-muted/80" /><div className="h-3 w-20 animate-pulse rounded bg-muted/60" /></div>)}
        </div>
      </div>
    );
  }

  return (
    <main className="skeleton-group mx-auto min-h-screen w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10" aria-busy="true">
      <p role="status" className="sr-only">Loading page</p>
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-border pb-6">
        <div className="space-y-3">
          <div className="h-2.5 w-24 animate-pulse rounded-full bg-primary/20" />
          <div className="h-8 w-64 max-w-[70vw] animate-pulse rounded-lg bg-foreground/10" />
          <div className="h-3 w-[min(28rem,75vw)] animate-pulse rounded-full bg-muted" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-24 animate-pulse rounded-xl border border-border bg-card" />
          <div className="h-10 w-32 animate-pulse rounded-xl bg-primary/15" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 rounded-xl border border-border bg-card/70 p-1">
          {["w-16", "w-20", "w-14"].map((width, item) => <div key={item} className={`h-8 ${width} animate-pulse rounded-lg ${item === 0 ? "bg-secondary" : "bg-muted/60"}`} />)}
        </div>
        <div className="h-9 w-56 max-w-full animate-pulse rounded-xl border border-border bg-card" />
      </div>

      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(250px,0.8fr)]">
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-5">
            <div className="space-y-2"><div className="h-4 w-32 animate-pulse rounded bg-foreground/10" /><div className="h-2.5 w-48 max-w-[45vw] animate-pulse rounded bg-muted/70" /></div>
            <div className="h-8 w-8 animate-pulse rounded-lg bg-secondary" />
          </div>
          {[0, 1, 2, 3].map((item) => <div key={item} className="flex items-center gap-3 border-b border-border/70 px-4 py-4 last:border-0 sm:gap-4 sm:px-5">
            <div className="flex h-10 w-10 shrink-0 animate-pulse items-center justify-center rounded-xl border border-border bg-secondary"><div className="h-4 w-4 rounded bg-muted" /></div>
            <div className="min-w-0 flex-1 space-y-2"><div className={`h-3.5 ${item % 2 ? "w-2/5" : "w-1/2"} animate-pulse rounded bg-foreground/10`} /><div className="h-2.5 w-2/3 max-w-sm animate-pulse rounded bg-muted/70" /></div>
            <div className="hidden h-7 w-16 animate-pulse rounded-full bg-secondary sm:block" />
            <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-muted/60" />
          </div>)}
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3"><div className="h-9 w-9 animate-pulse rounded-xl bg-primary/15" /><div className="h-4 w-28 animate-pulse rounded bg-foreground/10" /></div>
            <div className="h-7 w-20 animate-pulse rounded bg-foreground/10" />
            <div className="mt-3 h-2 w-full animate-pulse rounded-full bg-muted"><div className="h-full w-2/5 rounded-full bg-primary/25" /></div>
            <div className="mt-3 h-2.5 w-3/4 animate-pulse rounded bg-muted/70" />
          </section>
          <section className="rounded-2xl border border-border bg-secondary/30 p-5">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="mt-4 space-y-3"><div className="h-3 w-full animate-pulse rounded bg-muted/80" /><div className="h-3 w-4/5 animate-pulse rounded bg-muted/60" /><div className="h-3 w-3/5 animate-pulse rounded bg-muted/50" /></div>
          </section>
        </aside>
      </div>
    </main>
  );
}

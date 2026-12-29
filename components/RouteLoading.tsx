type RouteLoadingProps = {
  variant?: "page" | "workspace" | "admin";
};

export default function RouteLoading({ variant = "page" }: RouteLoadingProps) {
  if (variant === "workspace") {
    return (
      <div className="flex min-h-0 flex-1 flex-col bg-background p-4 sm:p-6" aria-busy="true">
        <p role="status" className="sr-only">Loading workspace</p>
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="h-5 w-48 animate-pulse rounded bg-muted" />
          <div className="h-8 w-28 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="mx-auto mt-8 w-full max-w-4xl space-y-5">
          <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-muted" />
          <div className="ml-auto h-12 w-1/2 animate-pulse rounded-2xl bg-muted" />
          <div className="h-24 w-4/5 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (variant === "admin") {
    return (
      <div className="space-y-5" aria-busy="true">
        <p role="status" className="sr-only">Loading administration</p>
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl space-y-5 px-4 py-8 sm:px-6" aria-busy="true">
      <p role="status" className="sr-only">Loading page</p>
      <div className="h-8 w-52 animate-pulse rounded bg-muted" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      <div className="h-40 animate-pulse rounded-2xl border border-border bg-card" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="h-28 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    </main>
  );
}

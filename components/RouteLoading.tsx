import type { ReactNode } from "react";

type RouteLoadingProps = {
  variant?: "page" | "home" | "workspace" | "compare" | "admin" | "library" | "settings" | "auth" | "share" | "admin-list" | "admin-report";
};

function Bar({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-shape rounded-md bg-muted ${className}`} />;
}

function Frame({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <section role="status" aria-label={label} aria-busy="true" className={`skeleton-group min-w-0 ${className}`}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </section>
  );
}

function PageHeading({ width = "w-64" }: { width?: string }) {
  return <header className="space-y-3 border-b border-border pb-6"><Bar className="h-2.5 w-24 rounded-full bg-primary/20" /><Bar className={`h-8 max-w-[75vw] ${width} rounded-lg bg-foreground/10`} /><Bar className="h-3 w-[min(30rem,75vw)] rounded-full bg-muted/70" /></header>;
}

export default function RouteLoading({ variant = "page" }: RouteLoadingProps) {
  if (variant === "workspace") {
    return <Frame label="Loading document chat" className="flex h-full min-h-0 flex-1 flex-col bg-background">
      <div className="flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-border bg-card/70 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3"><Bar className="h-10 w-10 shrink-0 rounded-xl bg-secondary" /><div className="space-y-2"><Bar className="h-4 w-40 max-w-[45vw] bg-foreground/10" /><Bar className="h-2.5 w-24" /></div></div>
        <div className="flex gap-2">{[0, 1, 2, 3].map((i) => <Bar key={i} className="h-8 w-8 rounded-lg sm:w-12" />)}</div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 py-6 sm:px-6 sm:py-8"><div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="ml-auto flex w-fit max-w-[82%] gap-2 rounded-2xl rounded-br-md border border-border bg-secondary/70 px-4 py-3"><Bar className="h-3 w-40 max-w-[45vw]" /></div>
        <div className="flex gap-3 sm:gap-4"><Bar className="h-9 w-9 shrink-0 rounded-xl bg-secondary" /><div className="min-w-0 flex-1 space-y-3 pt-1"><Bar className="h-3 w-16 rounded-full bg-primary/20" /><div className="space-y-2.5"><Bar className="h-3 w-full max-w-3xl" /><Bar className="h-3 w-[92%] max-w-2xl" /><Bar className="h-3 w-[68%] max-w-xl" /></div><div className="mt-4 rounded-xl border border-border bg-card p-4"><Bar className="mb-3 h-3 w-28" /><Bar className="h-2.5 w-full max-w-2xl" /><Bar className="mt-2.5 h-2.5 w-4/5 max-w-xl" /></div></div></div>
      </div></div>
      <div className="shrink-0 border-t border-border bg-card/70 px-4 py-4 sm:px-6"><div className="mx-auto flex min-h-14 w-full max-w-4xl items-center gap-3 rounded-2xl border border-border bg-background px-4 shadow-sm"><Bar className="h-8 w-8 shrink-0 rounded-full" /><Bar className="h-3 flex-1" /><Bar className="h-8 w-8 shrink-0 rounded-full" /></div><Bar className="mx-auto mt-2 h-2 w-24 rounded-full" /></div>
    </Frame>;
  }

  if (variant === "compare") {
    return <Frame label="Loading document comparison" className="flex h-full min-h-0 flex-1 flex-col bg-background">
      <div className="flex h-[68px] shrink-0 items-center gap-3 border-b border-border bg-card/70 px-4 sm:px-6"><Bar className="h-10 w-10 rounded-xl bg-secondary" /><div className="space-y-2"><Bar className="h-4 w-44 bg-foreground/10" /><Bar className="h-2.5 w-24" /></div></div>
      <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-2 border-b border-border bg-muted/20 px-4 py-2 sm:px-6">{[0, 1, 2].map((i) => <Bar key={i} className="h-7 w-32 max-w-[34vw] rounded-full border border-border bg-card" />)}</div>
      <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-4 py-6 sm:px-6 sm:py-8"><div className="mx-auto w-full max-w-5xl space-y-6"><Bar className="ml-auto h-9 w-1/2 max-w-sm rounded-2xl bg-secondary" /><div className="grid gap-4 md:grid-cols-2">{[0, 1].map((i) => <div key={i} className="rounded-2xl border border-border bg-card p-4 sm:p-5"><Bar className="mb-4 h-3 w-28 rounded-full bg-primary/20" /><div className="space-y-3"><Bar className="h-3 w-full" /><Bar className="h-3 w-[88%]" /><Bar className="h-3 w-[65%]" /></div><div className="mt-5 rounded-xl border border-border bg-background p-3"><Bar className="mb-3 h-2.5 w-20" /><Bar className="h-2.5 w-full" /><Bar className="mt-2 h-2.5 w-3/4" /></div></div>)}</div></div></div>
      <div className="shrink-0 border-t border-border bg-card/70 px-4 py-4 sm:px-6"><div className="mx-auto flex min-h-14 w-full max-w-4xl items-center gap-3 rounded-2xl border border-border bg-background px-4"><Bar className="h-8 w-8 rounded-full" /><Bar className="h-3 flex-1" /><Bar className="h-8 w-8 rounded-full" /></div></div>
    </Frame>;
  }

  if (variant === "admin" || variant === "admin-list") {
    return <Frame label="Loading admin console" className="space-y-6">
      <PageHeading width={variant === "admin" ? "w-44" : "w-56"} />
      {variant === "admin" ? <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="rounded-2xl border border-border bg-card p-4 sm:p-5"><div className="flex justify-between"><Bar className="h-3 w-24" /><Bar className="h-9 w-9 rounded-xl bg-secondary" /></div><Bar className="mt-5 h-7 w-20 bg-foreground/10" /></div>)}</div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="rounded-2xl border border-border bg-card p-5"><Bar className="h-10 w-10 rounded-xl bg-secondary" /><Bar className="mt-5 h-4 w-32 bg-foreground/10" /><Bar className="mt-3 h-3 w-full" /><Bar className="mt-2 h-3 w-3/4" /></div>)}</div></> : <div className="overflow-hidden rounded-2xl border border-border bg-card"><div className="flex items-center justify-between gap-4 border-b border-border p-5"><Bar className="h-5 w-40 bg-foreground/10" /><Bar className="h-10 w-64 max-w-[40vw] rounded-xl" /></div><div className="hidden grid-cols-5 gap-4 border-b border-border px-5 py-3 sm:grid">{[0, 1, 2, 3, 4].map(i => <Bar key={i} className="h-3 w-20" />)}</div>{[0, 1, 2, 3, 4, 5, 6].map(i => <div key={i} className="flex items-center gap-3 border-b border-border/70 px-5 py-4 last:border-0"><Bar className="h-9 w-9 shrink-0 rounded-full bg-secondary" /><div className="min-w-0 flex-1"><Bar className="h-3.5 w-40 max-w-[50vw] bg-foreground/10" /><Bar className="mt-2 h-2.5 w-28" /></div><Bar className="hidden h-3 w-20 sm:block" /><Bar className="hidden h-3 w-16 md:block" /></div>)}</div>}
    </Frame>;
  }

  if (variant === "admin-report") {
    return <Frame label="Loading admin report" className="space-y-6"><PageHeading width="w-60" /><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map(i => <div key={i} className="rounded-2xl border border-border bg-card p-5"><Bar className="h-3 w-24" /><Bar className="mt-4 h-7 w-20 bg-foreground/10" /><Bar className="mt-3 h-3 w-28" /></div>)}</div><div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]"><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-4 w-40 bg-foreground/10" /><Bar className="mt-6 h-44 w-full rounded-xl bg-secondary/40" /></div><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-4 w-32 bg-foreground/10" /><div className="mt-5 space-y-4">{[0, 1, 2, 3, 4].map(i => <div key={i} className="flex items-center gap-3"><Bar className="h-8 w-8 rounded-lg bg-secondary" /><Bar className="h-3 flex-1" /><Bar className="h-3 w-12" /></div>)}</div></div></div><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-4 w-36 bg-foreground/10" /><div className="mt-5 space-y-4">{[0, 1, 2, 3].map(i => <div key={i} className="flex gap-4"><Bar className="h-3 flex-1" /><Bar className="h-3 w-24" /><Bar className="h-3 w-20" /></div>)}</div></div></Frame>;
  }
  if (variant === "settings") {
    return <Frame label="Loading settings" className="mx-auto min-h-screen max-w-6xl px-4 py-7 sm:px-6 sm:py-10"><PageHeading width="w-52" /><div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.7fr)]"><div className="space-y-4">{[0, 1, 2].map(i => <div key={i} className="rounded-2xl border border-border bg-card p-5 sm:p-6"><Bar className="h-5 w-36 bg-foreground/10" /><Bar className="mt-3 h-3 w-3/4" /><div className="mt-6 grid gap-3 sm:grid-cols-2"><Bar className="h-11 rounded-xl" /><Bar className="h-11 rounded-xl" /></div></div>)}</div><div className="space-y-4"><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-5 w-32 bg-foreground/10" /><Bar className="mt-5 h-12 w-12 rounded-full bg-secondary" /><Bar className="mt-4 h-3 w-full" /><Bar className="mt-2 h-3 w-4/5" /></div><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-4 w-28 bg-foreground/10" /><Bar className="mt-4 h-10 w-full rounded-xl" /></div></div></div></Frame>;
  }

  if (variant === "library") {
    return <Frame label="Loading document library" className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 sm:py-12"><Bar className="mb-8 h-9 w-20 rounded-xl" /><div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between"><div className="space-y-3"><Bar className="h-2.5 w-24 rounded-full bg-primary/20" /><Bar className="h-9 w-72 max-w-[70vw] bg-foreground/10" /><Bar className="h-3 w-[min(32rem,75vw)]" /></div><Bar className="h-11 w-44 rounded-xl bg-primary/15" /></div><div className="mt-7 space-y-7">{[0, 1].map(group => <section key={group}><Bar className="mb-3 h-3.5 w-36 bg-foreground/10" /><div className="overflow-hidden rounded-2xl border border-border bg-card">{[0, 1, 2].map(item => <div key={item} className="flex items-center gap-4 border-b border-border/70 p-4 last:border-0"><Bar className="h-10 w-10 shrink-0 rounded-xl bg-secondary" /><div className="min-w-0 flex-1"><Bar className="h-3.5 w-48 max-w-[55vw] bg-foreground/10" /><Bar className="mt-2 h-2.5 w-24" /></div><Bar className="hidden h-9 w-24 rounded-lg sm:block" /><Bar className="h-8 w-8 rounded-lg" /></div>)}</div></section>)}</div></Frame>;
  }

  if (variant === "auth") {
    return <Frame label="Loading account form" className="auth-page min-h-screen bg-background"><div className="grid min-h-screen md:grid-cols-2"><div className="hidden border-r border-border bg-secondary/30 p-10 md:block"><Bar className="h-8 w-32 bg-foreground/10" /><Bar className="mt-24 h-10 w-3/4 bg-foreground/10" /><Bar className="mt-4 h-4 w-2/3" /><div className="mt-12 space-y-4">{[0, 1, 2].map(i => <Bar key={i} className="h-4 w-3/4" />)}</div></div><div className="flex items-center justify-center p-6"><div className="w-full max-w-sm"><Bar className="mx-auto h-10 w-10 rounded-xl bg-secondary" /><Bar className="mx-auto mt-6 h-7 w-48 bg-foreground/10" /><Bar className="mx-auto mt-3 h-3 w-64 max-w-full" /><Bar className="mt-8 h-11 w-full rounded-xl" /><Bar className="mt-3 h-11 w-full rounded-xl" /><Bar className="my-6 h-px w-full" /><Bar className="h-11 w-full rounded-xl" /><Bar className="mt-3 h-11 w-full rounded-xl" /><Bar className="mt-3 h-10 w-full rounded-xl bg-primary/15" /></div></div></div></Frame>;
  }

  if (variant === "share") {
    return <Frame label="Loading shared document" className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6"><div className="mb-8 flex items-center justify-between border-b border-border pb-5"><div><Bar className="h-5 w-36 bg-foreground/10" /><Bar className="mt-2 h-3 w-52" /></div><Bar className="h-9 w-24 rounded-xl" /></div><div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]"><div className="min-h-[60vh] rounded-2xl border border-border bg-card p-6"><Bar className="h-5 w-1/2 bg-foreground/10" /><div className="mt-8 space-y-4"><Bar className="h-3 w-full" /><Bar className="h-3 w-[92%]" /><Bar className="h-3 w-4/5" /><Bar className="mt-8 h-40 w-full rounded-xl bg-secondary/40" /><Bar className="h-3 w-full" /><Bar className="h-3 w-3/4" /></div></div><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-5 w-36 bg-foreground/10" /><Bar className="mt-5 h-12 w-full rounded-xl" /><Bar className="mt-3 h-12 w-full rounded-xl" /></div></div></Frame>;
  }

  if (variant === "home") {
    return <Frame label="Loading DocsChat" className="min-h-screen bg-background px-5 py-5 sm:px-8 lg:px-12"><div className="mx-auto max-w-7xl"><div className="flex h-12 items-center justify-between border-b border-border pb-3"><Bar className="h-8 w-32 bg-foreground/10" /><div className="flex gap-3"><Bar className="h-9 w-20 rounded-lg" /><Bar className="h-9 w-24 rounded-lg bg-primary/15" /></div></div><div className="grid items-center gap-10 py-16 lg:grid-cols-[0.95fr_1.05fr] lg:py-24"><div><Bar className="h-8 w-56 rounded-full" /><Bar className="mt-7 h-20 w-[min(38rem,80vw)] bg-foreground/10 sm:h-28" /><Bar className="mt-6 h-4 w-[min(32rem,75vw)]" /><Bar className="mt-3 h-4 w-4/5" /><div className="mt-9 rounded-2xl border border-border bg-card p-5 sm:p-7"><Bar className="mb-6 h-5 w-48 bg-foreground/10" /><Bar className="h-32 w-full rounded-xl bg-secondary/40" /><Bar className="mt-4 h-11 w-40 rounded-xl bg-primary/15" /></div></div><div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"><div className="flex items-center gap-3 border-b border-border pb-4"><Bar className="h-9 w-9 rounded-xl bg-secondary" /><div><Bar className="h-3 w-36 bg-foreground/10" /><Bar className="mt-2 h-2.5 w-28" /></div></div><Bar className="ml-auto mt-6 h-12 w-3/4 rounded-2xl bg-secondary" /><div className="mt-6 flex gap-3"><Bar className="h-8 w-8 rounded-lg bg-secondary" /><div className="flex-1 space-y-3"><Bar className="h-3 w-3/4 bg-foreground/10" /><Bar className="h-3 w-full" /><Bar className="h-3 w-4/5" /></div></div><Bar className="mt-6 h-11 w-full rounded-xl" /></div></div><div className="grid gap-3 md:grid-cols-3">{[0, 1, 2].map(i => <div key={i} className="rounded-2xl border border-border bg-card p-5"><Bar className="h-9 w-9 rounded-xl bg-secondary" /><Bar className="mt-5 h-4 w-40 bg-foreground/10" /><Bar className="mt-3 h-3 w-full" /><Bar className="mt-2 h-3 w-3/4" /></div>)}</div></div></Frame>;
  }

  return <Frame label="Loading page" className="mx-auto min-h-screen w-full max-w-6xl px-4 py-7 sm:px-6 sm:py-10"><PageHeading /><div className="mt-6 flex flex-wrap justify-between gap-3"><div className="flex gap-2 rounded-xl border border-border bg-card/70 p-1">{[0, 1, 2].map(i => <Bar key={i} className="h-8 w-16 rounded-lg" />)}</div><Bar className="h-9 w-56 rounded-xl" /></div><div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(250px,0.8fr)]"><div className="overflow-hidden rounded-2xl border border-border bg-card">{[0, 1, 2, 3, 4].map(i => <div key={i} className="flex items-center gap-3 border-b border-border/70 px-4 py-4 last:border-0"><Bar className="h-10 w-10 shrink-0 rounded-xl bg-secondary" /><div className="min-w-0 flex-1"><Bar className="h-3.5 w-1/2 bg-foreground/10" /><Bar className="mt-2 h-2.5 w-2/3" /></div></div>)}</div><div className="space-y-4"><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-4 w-28 bg-foreground/10" /><Bar className="mt-4 h-8 w-20 bg-foreground/10" /><Bar className="mt-4 h-2 w-full rounded-full" /></div><div className="rounded-2xl border border-border bg-card p-5"><Bar className="h-3 w-full" /><Bar className="mt-3 h-3 w-4/5" /></div></div></div></Frame>;
}

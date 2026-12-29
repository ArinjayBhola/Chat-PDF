import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return <div className="min-h-screen bg-muted/20 text-foreground"><header className="glass-nav sticky top-0 z-40 border-b border-border"><div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 md:px-8"><div><p className="text-base font-semibold tracking-tight">ChatDoc <span className="text-muted-foreground">Admin</span></p><p className="hidden text-xs text-muted-foreground sm:block">Workspace operations</p></div><Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium shadow-sm transition hover:bg-muted sm:px-4"><span aria-hidden="true">&larr;</span> Back to app</Link></div></header><div className="mx-auto grid max-w-[1600px] gap-5 p-4 sm:p-6 md:p-8 lg:grid-cols-[220px_minmax(0,1fr)]"><aside className="glass-sidebar rounded-2xl border p-2 lg:sticky lg:top-24 lg:self-start"><AdminNav /></aside><main className="min-w-0 space-y-6">{children}</main></div></div>;
}

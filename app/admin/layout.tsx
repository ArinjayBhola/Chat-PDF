import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/40 text-foreground">
      <header className="glass-nav sticky top-0 z-40 border-b border-border">
        <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ShieldCheck size={18} /></span>
            <span className="min-w-0"><span className="block text-sm font-semibold leading-4 tracking-tight">DocChat</span><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Admin console</span></span>
          </Link>
          <Link href="/" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium transition hover:bg-accent sm:px-4"><span className="hidden sm:inline">Open workspace</span><span className="sm:hidden">Workspace</span><ArrowUpRight size={15} /></Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1680px] gap-5 px-4 py-5 sm:px-6 md:py-7 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-7 lg:px-8">
        <aside className="glass-sidebar rounded-2xl border p-2 lg:sticky lg:top-24 lg:self-start">
          <AdminNav />
          <div className="mt-3 hidden border-t border-sidebar-border px-3 pb-2 pt-4 lg:block">
            <p className="text-xs font-medium text-sidebar-foreground">Protected operations</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Admin access is checked on the server and recorded in access logs.</p>
          </div>
        </aside>
        <main className="min-w-0 space-y-6">{children}</main>
      </div>
    </div>
  );
}

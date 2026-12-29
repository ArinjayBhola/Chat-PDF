import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { bytes, time } from "@/lib/admin-format";
import { PageHeading } from "@/components/admin/AdminUI";
import Link from "next/link";
import { Activity, ArrowRight, Cpu, Files, HardDrive, ShieldAlert, Users } from "lucide-react";
export default async function AdminPage() {
 if (!await isAdmin("overview")) notFound();
 const totals = await db.execute(sql`SELECT (SELECT count(*) FROM users) AS users, count(*) AS documents, COALESCE(sum(file_size_bytes) FILTER (WHERE file_deleted='false'),0) AS bytes, count(*) FILTER (WHERE file_size_bytes IS NULL AND file_deleted='false') AS unknown, count(*) FILTER (WHERE pdf_status='FAILED') AS failed, (SELECT COALESCE(sum(active_seconds)::numeric / NULLIF(count(DISTINCT user_id),0),0) FROM activity_visits) AS average FROM chats`);
 const t=totals.rows[0];
 const metrics = [
  { label: "Registered users", value: String(t.users), icon: Users },
  { label: "Document records", value: String(t.documents), icon: Files },
  { label: "Known storage", value: bytes(t.bytes), icon: HardDrive },
  { label: "Avg. active time / user", value: time(t.average), icon: Activity },
  { label: "Failed documents", value: String(t.failed), icon: ShieldAlert },
 ];
 const sections = [
  { path: "users", title: "User directory", description: "Find accounts and review account usage.", icon: Users },
  { path: "documents", title: "Documents & storage", description: "Review file processing and storage alerts.", icon: Files },
  { path: "engagement", title: "Engagement", description: "Explore activity, route time, and retention.", icon: Activity },
  { path: "ai", title: "AI usage & errors", description: "Review model usage and provider failures.", icon: Cpu },
  { path: "access-logs", title: "Access logs", description: "Review allowed and denied admin requests.", icon: ShieldAlert },
 ];
 return <>
  <PageHeading title="Overview" description="A measured view of account activity and registered document storage." />

  <section aria-label="Current totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
   {metrics.map(({ label, value, icon: Icon }) => <article key={label} className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
    <div className="flex items-center justify-between gap-3"><p className="text-xs font-medium leading-5 text-muted-foreground">{label}</p><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon aria-hidden="true" size={17}/></span></div>
    <p className="mt-4 break-words text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</p>
   </article>)}
  </section>

  <div className="flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3.5 text-sm leading-6">
   <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><HardDrive size={15}/></span>
   <p className="text-muted-foreground"><span className="font-semibold text-foreground">Storage note.</span> {String(t.unknown)} retained documents have unknown size. Totals exclude deleted files and unregistered uploads.</p>
  </div>

  <section aria-labelledby="admin-sections-title">
   <div className="mb-3 flex items-end justify-between gap-3"><div><h2 id="admin-sections-title" className="text-lg font-semibold tracking-tight">Administration</h2><p className="mt-1 text-sm text-muted-foreground">Open a focused view of a specific part of the workspace.</p></div></div>
   <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
    {sections.map(({ path, title, description, icon: Icon }) => <Link key={path} href={"/admin/" + path} className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-accent/30 sm:p-5">
     <div className="flex items-start justify-between gap-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-secondary text-foreground"><Icon aria-hidden="true" size={18}/></span><ArrowRight aria-hidden="true" size={16} className="mt-1 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"/></div>
     <h3 className="mt-4 text-sm font-semibold">{title}</h3><p className="mt-1.5 text-xs leading-5 text-muted-foreground">{description}</p>
    </Link>)}
   </div>
  </section>

  <p className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">Time is cumulative foreground activity per tracked user, pauses after 60 seconds without input, and excludes admin routes. Historical login, time, and model usage cannot be reconstructed.</p>
 </>;
}

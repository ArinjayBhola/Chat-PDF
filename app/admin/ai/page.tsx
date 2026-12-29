import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

import { Table, PageHeading } from "@/components/admin/AdminUI";
import { ProviderMonitoring } from "@/components/AdminMonitoring";
import ModelRoutingControl from "@/components/admin/ModelRoutingControl";
export default async function AIPage() {
 if (!await isAdmin("ai")) notFound();
 const models=await db.execute(sql`SELECT model, string_agg(DISTINCT feature, ', ') AS feature, count(*) AS requests, count(DISTINCT user_id) AS users FROM model_usage GROUP BY model ORDER BY count(*) DESC`);
 return <><PageHeading title="AI usage & errors" description="Understand which models serve users most often and review categorized provider failures."/><ModelRoutingControl/><section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"><div className="p-4 sm:p-5"><h2 className="text-lg font-semibold">AI models used</h2><p className="mt-1 text-sm text-muted-foreground">Completed chat, comparison and mind map responses; provider probes excluded.</p></div><Table heads={["Model","Feature","Responses","Users"]} rows={models.rows.map(r=>[String(r.model),String(r.feature),String(r.requests),String(r.users)])}/></section><ProviderMonitoring/></>;
}

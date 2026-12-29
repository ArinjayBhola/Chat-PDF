import { notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { PageHeading } from "@/components/admin/AdminUI";
import { AccessMonitoring } from "@/components/AdminMonitoring";
export default async function AccessPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
 if (!await isAdmin("access-logs")) notFound();
 const params=await searchParams;
 const requested=Number(params.page||1);
 const page=Number.isSafeInteger(requested)&&requested>0?Math.min(requested,10000):1;
 return <><PageHeading title="Access logs" description="Review allowed and denied admin requests in small, paginated batches."/><AccessMonitoring page={page}/></>;
}

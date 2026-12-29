import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { DEFAULT_MODEL_PROVIDER_ORDER, getModelProviderOrder, isModelProviderOrder, PROVIDER_MODELS, setModelProviderOrder } from "@/lib/model-routing";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  if (!await isAdmin("ai")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const usage = await db.execute(sql`SELECT model,
      count(*) FILTER (WHERE created_at >= date_trunc('day', now()))::int AS requests,
      COALESCE(sum(input_tokens) FILTER (WHERE created_at >= now() - interval '1 minute'), 0)::bigint AS input_tokens_minute,
      COALESCE(sum(input_tokens + output_tokens) FILTER (WHERE created_at >= now() - interval '1 minute'), 0)::bigint AS total_tokens_minute,
      COALESCE(sum(input_tokens + output_tokens) FILTER (WHERE created_at >= date_trunc('day', now())), 0)::bigint AS total_tokens_today
      FROM provider_request_usage GROUP BY model`);
    const counts = new Map(usage.rows.map((row) => [String(row.model), row]));
    const metrics = (provider: "gemini" | "groq") => {
      const config = PROVIDER_MODELS[provider];
      const row = counts.get(config.modelId);
      return {
        requests: Number(row?.requests || 0),
        limit: config.freeRpdReference,
        model: config.modelId,
        tokensMinute: Number(config.tokenMetric === "input" ? row?.input_tokens_minute || 0 : row?.total_tokens_minute || 0),
        tokensToday: Number(row?.total_tokens_today || 0),
        tokensMinuteLimit: config.freeTpmReference ?? null,
        tokensDayLimit: config.freeTpdReference ?? null,
        tokenMetric: config.tokenMetric,
      };
    };
    return NextResponse.json({
      order: await getModelProviderOrder(),
      defaultOrder: DEFAULT_MODEL_PROVIDER_ORDER,
      usage: { gemini: metrics("gemini"), groq: metrics("groq") },
    });
  } catch (error) {
    console.error("Unable to load provider usage; admin migrations may be missing", error);
    return NextResponse.json({ error: "Admin settings tables are missing. Run npx tsx scripts/setup-admin.ts with DATABASE_URL configured." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!await isAdmin("ai")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }
  const order = (body as { order?: unknown } | null)?.order;
  if (!isModelProviderOrder(order)) return NextResponse.json({ error: "Choose Gemini and Groq once each, in priority order." }, { status: 400 });
  try {
    await setModelProviderOrder(order);
    return NextResponse.json({ order });
  } catch (error) {
    console.error("Unable to save model priority; admin migrations may be missing", error);
    return NextResponse.json({ error: "Could not save model priority. Run npx tsx scripts/setup-admin.ts with DATABASE_URL configured." }, { status: 503 });
  }
}

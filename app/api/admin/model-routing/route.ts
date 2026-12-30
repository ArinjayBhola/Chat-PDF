import { isAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { DEFAULT_MODEL_PROVIDER_ORDER, getModelProviderOrder, isModelProviderOrder, PROVIDER_MODELS, setModelProviderOrder, type ModelProvider } from "@/lib/model-routing";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type OpenRouterKeyResponse = {
  data?: {
    limit?: number | null;
    limit_remaining?: number | null;
    limit_reset?: string | null;
    usage_daily?: number;
    free_model_daily_requests?: {
      used?: number;
      limit?: number;
      remaining?: number;
    };
    effective_budget?: {
      limit_usd?: number;
      remaining_usd?: number;
      reset_interval?: string | null;
    } | null;
  };
};

async function getOpenRouterKeyUsage() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return { configured: false as const };

  try {
    const response = await fetch("https://openrouter.ai/api/v1/key", {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return { configured: true as const, available: false as const };

    const payload = await response.json() as OpenRouterKeyResponse;
    const data = payload.data;
    if (!data) return { configured: true as const, available: false as const };
    return {
      configured: true as const,
      available: true as const,
      limitUsd: typeof data.limit === "number" ? data.limit : null,
      remainingUsd: typeof data.limit_remaining === "number" ? data.limit_remaining : null,
      usageTodayUsd: typeof data.usage_daily === "number" ? data.usage_daily : null,
      limitReset: data.limit_reset || null,
      freeModelRequests: data.free_model_daily_requests &&
        typeof data.free_model_daily_requests.used === "number" &&
        typeof data.free_model_daily_requests.limit === "number" &&
        typeof data.free_model_daily_requests.remaining === "number"
        ? {
            used: data.free_model_daily_requests.used,
            limit: data.free_model_daily_requests.limit,
            remaining: data.free_model_daily_requests.remaining,
          }
        : null,
      effectiveBudget: data.effective_budget ? {
        limitUsd: typeof data.effective_budget.limit_usd === "number" ? data.effective_budget.limit_usd : null,
        remainingUsd: typeof data.effective_budget.remaining_usd === "number" ? data.effective_budget.remaining_usd : null,
        resetInterval: data.effective_budget.reset_interval || null,
      } : null,
    };
  } catch {
    return { configured: true as const, available: false as const };
  }
}

async function getGroqRateLimitSnapshot() {
  try {
    const result = await db.execute(sql`SELECT value, updated_at FROM app_settings WHERE key = 'groq_rate_limit_snapshot' LIMIT 1`);
    const row = result.rows[0];
    if (!row) return null;
    const value = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
    if (!value || typeof value !== "object") return null;
    return { ...(value as Record<string, unknown>), updatedAt: row.updated_at };
  } catch {
    return null;
  }
}

export async function GET() {
  if (!await isAdmin("ai")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const [usage, order, openrouterKeyUsage, groqRateLimitSnapshot] = await Promise.all([db.execute(sql`SELECT provider,
      count(*) FILTER (WHERE created_at >= date_trunc('day', now()))::int AS requests,
      max(created_at) FILTER (WHERE input_tokens + output_tokens > 0) AS last_successful_at,
      COALESCE(sum(input_tokens) FILTER (WHERE created_at >= now() - interval '1 minute'), 0)::bigint AS input_tokens_minute,
      COALESCE(sum(input_tokens + output_tokens) FILTER (WHERE created_at >= now() - interval '1 minute'), 0)::bigint AS total_tokens_minute,
      COALESCE(sum(input_tokens + output_tokens) FILTER (WHERE created_at >= date_trunc('day', now())), 0)::bigint AS total_tokens_today
      FROM provider_request_usage GROUP BY provider`), getModelProviderOrder(), getOpenRouterKeyUsage(), getGroqRateLimitSnapshot()]);
    const counts = new Map(usage.rows.map((row) => [String(row.provider), row]));
    const metrics = (provider: ModelProvider) => {
      const config = PROVIDER_MODELS[provider];
      const row = counts.get(provider);
      return {
        requests: Number(row?.requests || 0),
        lastSuccessfulAt: row?.last_successful_at ?? null,
        limit: config.freeRpdReference ?? null,
        model: config.modelId,
        tokensMinute: Number(config.tokenMetric === "input" ? row?.input_tokens_minute || 0 : row?.total_tokens_minute || 0),
        tokensToday: Number(row?.total_tokens_today || 0),
        tokensMinuteLimit: config.freeTpmReference ?? null,
        tokensDayLimit: config.freeTpdReference ?? null,
        tokenMetric: config.tokenMetric,
      };
    };
    return NextResponse.json({
      order,
      defaultOrder: DEFAULT_MODEL_PROVIDER_ORDER,
      usage: { gemini: metrics("gemini"), groq: metrics("groq"), openrouter: metrics("openrouter") },
      openrouterKeyUsage,
      groqRateLimitSnapshot,
    }, { headers: { "Cache-Control": "no-store, max-age=0" } });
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
  if (!isModelProviderOrder(order)) return NextResponse.json({ error: "Choose Gemini, Groq, and OpenRouter once each, in priority order." }, { status: 400 });
  try {
    await setModelProviderOrder(order);
    return NextResponse.json({ order });
  } catch (error) {
    console.error("Unable to save model priority; admin migrations may be missing", error);
    return NextResponse.json({ error: "Could not save model priority. Run npx tsx scripts/setup-admin.ts with DATABASE_URL configured." }, { status: 503 });
  }
}

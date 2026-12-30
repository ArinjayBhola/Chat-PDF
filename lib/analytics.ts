import { providerErrorCategory } from "@/lib/admin-policy";
import "server-only";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
export async function recordModelUsage(userId: string, model: string, feature: string) {
 try { await db.execute(sql`INSERT INTO model_usage (id,user_id,model,feature) VALUES (${crypto.randomUUID()},${userId},${model},${feature})`); }
 catch { console.error("Model analytics write failed"); }
}

export async function recordProviderRequest(provider: string, model: string, feature: string) {
 const id = crypto.randomUUID();
 try {
  await db.execute(sql`INSERT INTO provider_request_usage (id,provider,model,feature) VALUES (${id},${provider},${model},${feature})`);
  return id;
 }
 catch { console.error("Provider request analytics write failed"); return undefined; }
}

export async function recordProviderRequestTokens(id: string | undefined, inputTokens: number | undefined, outputTokens: number | undefined) {
 if (!id) return;
 const input = Math.max(0, Math.floor(inputTokens || 0));
 const output = Math.max(0, Math.floor(outputTokens || 0));
 try { await db.execute(sql`UPDATE provider_request_usage SET input_tokens = ${input}, output_tokens = ${output} WHERE id = ${id}`); }
 catch { console.error("Provider token analytics write failed"); }
}

export async function recordGroqRateLimitSnapshot(headers: Record<string, string> | undefined) {
 if (!headers) return;
 const pick = (name: string) => {
  const raw = headers[name];
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
 };
 const snapshot = {
  requestLimit: pick("x-ratelimit-limit-requests"),
  requestsRemaining: pick("x-ratelimit-remaining-requests"),
  requestReset: headers["x-ratelimit-reset-requests"] || null,
  tokenLimit: pick("x-ratelimit-limit-tokens"),
  tokensRemaining: pick("x-ratelimit-remaining-tokens"),
  tokenReset: headers["x-ratelimit-reset-tokens"] || null,
 };
 if (snapshot.requestLimit === null && snapshot.tokenLimit === null) return;
 try {
  await db.execute(sql`INSERT INTO app_settings (key, value, updated_at)
   VALUES ('groq_rate_limit_snapshot', ${JSON.stringify(snapshot)}::jsonb, now())
   ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`);
 } catch { console.error("Groq rate limit snapshot write failed"); }
}

export async function recordGroqRateLimitSnapshotFromError(error: unknown) {
 if (!error || typeof error !== "object" || !("responseHeaders" in error)) return;
 const responseHeaders = (error as { responseHeaders?: unknown }).responseHeaders;
 if (!responseHeaders || typeof responseHeaders !== "object") return;
 const headers = Object.fromEntries(
  Object.entries(responseHeaders).filter((entry): entry is [string, string] => typeof entry[1] === "string")
   .map(([key, value]) => [key.toLowerCase(), value]),
 );
 await recordGroqRateLimitSnapshot(headers);
}

export async function recordProviderError(provider: string, model: string, feature: string, error: unknown) {
 try { await db.execute(sql`INSERT INTO provider_errors(id,provider,model,feature,category) VALUES (${crypto.randomUUID()},${provider},${model},${feature},${providerErrorCategory(error)})`); }
 catch { console.error("Provider error analytics write failed"); }
}

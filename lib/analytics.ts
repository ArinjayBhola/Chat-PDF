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

export async function recordProviderError(provider: string, model: string, feature: string, error: unknown) {
 try { await db.execute(sql`INSERT INTO provider_errors(id,provider,model,feature,category) VALUES (${crypto.randomUUID()},${provider},${model},${feature},${providerErrorCategory(error)})`); }
 catch { console.error("Provider error analytics write failed"); }
}

import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

export type ModelProvider = "gemini" | "groq";
export type ModelProviderOrder = [ModelProvider, ModelProvider];

export const DEFAULT_MODEL_PROVIDER_ORDER: ModelProviderOrder = ["gemini", "groq"];
export const PROVIDER_MODELS: Record<ModelProvider, { modelId: string; label: string; freeRpdReference: number; freeTpmReference?: number; freeTpdReference?: number; tokenMetric: "input" | "total" }> = {
  gemini: { modelId: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", freeRpdReference: 500, tokenMetric: "input" },
  groq: { modelId: "openai/gpt-oss-120b", label: "GPT-OSS 120B", freeRpdReference: 100, freeTpmReference: 8_000, freeTpdReference: 200_000, tokenMetric: "total" },
};
const SETTING_KEY = "ai_provider_order";

export function isModelProviderOrder(value: unknown): value is ModelProviderOrder {
  return Array.isArray(value) && value.length === 2 &&
    value.every((provider) => provider === "gemini" || provider === "groq") &&
    value[0] !== value[1];
}

export async function getModelProviderOrder(): Promise<ModelProviderOrder> {
  try {
    const result = await db.execute(sql`SELECT value FROM app_settings WHERE key = ${SETTING_KEY} LIMIT 1`);
    const value = result.rows[0]?.value;
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    return isModelProviderOrder(parsed) ? parsed : DEFAULT_MODEL_PROVIDER_ORDER;
  } catch (error) {
    // Keep existing deployments working until the additive migration is applied.
    console.error("Unable to read AI provider order; using default", error);
    return DEFAULT_MODEL_PROVIDER_ORDER;
  }
}

export async function setModelProviderOrder(order: ModelProviderOrder): Promise<void> {
  await db.execute(sql`INSERT INTO app_settings (key, value, updated_at)
    VALUES (${SETTING_KEY}, ${JSON.stringify(order)}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`);
}

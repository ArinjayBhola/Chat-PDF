import { db } from "@/lib/db";
import { sql } from "drizzle-orm";

export type ModelProvider = "gemini" | "groq" | "openrouter";
export type ModelProviderOrder = [ModelProvider, ModelProvider, ModelProvider];

export const DEFAULT_MODEL_PROVIDER_ORDER: ModelProviderOrder = ["gemini", "groq", "openrouter"];
const DEFAULT_OPENROUTER_FREE_MODEL = "meta-llama/llama-3.3-70b-instruct:free";
const configuredOpenRouterModel = process.env.OPENROUTER_MODEL?.trim();
const openRouterModelId = configuredOpenRouterModel?.endsWith(":free")
  ? configuredOpenRouterModel
  : DEFAULT_OPENROUTER_FREE_MODEL;
export const PROVIDER_MODELS: Record<ModelProvider, { modelId: string; label: string; freeRpdReference?: number; freeTpmReference?: number; freeTpdReference?: number; tokenMetric: "input" | "total" }> = {
  gemini: { modelId: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", freeRpdReference: 500, tokenMetric: "input" },
  groq: { modelId: "openai/gpt-oss-120b", label: "GPT-OSS 120B", freeRpdReference: 100, freeTpmReference: 8_000, freeTpdReference: 200_000, tokenMetric: "total" },
  openrouter: { modelId: openRouterModelId, label: "OpenRouter (free model)", tokenMetric: "total" },
};
const SETTING_KEY = "ai_provider_order";

export function isModelProviderOrder(value: unknown): value is ModelProviderOrder {
  return Array.isArray(value) && value.length === 3 &&
    value.every((provider) => provider === "gemini" || provider === "groq" || provider === "openrouter") &&
    new Set(value).size === 3;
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

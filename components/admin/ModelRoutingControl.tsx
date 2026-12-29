"use client";

import { useEffect, useState } from "react";

type Provider = "gemini" | "groq";
type Order = [Provider, Provider];
type Usage = { requests: number; limit: number; model: string; tokensMinute: number; tokensToday: number; tokensMinuteLimit: number | null; tokensDayLimit: number | null; tokenMetric: "input" | "total" };
type UsageByProvider = Record<Provider, Usage>;
const emptyUsage: UsageByProvider = {
  gemini: { requests: 0, limit: 500, model: "gemini-3.5-flash-lite", tokensMinute: 0, tokensToday: 0, tokensMinuteLimit: null, tokensDayLimit: null, tokenMetric: "input" },
  groq: { requests: 0, limit: 100, model: "openai/gpt-oss-120b", tokensMinute: 0, tokensToday: 0, tokensMinuteLimit: 8000, tokensDayLimit: 200000, tokenMetric: "total" },
};
const options: { provider: Provider; order: Order; title: string; detail: string }[] = [
  { provider: "gemini", order: ["gemini", "groq"], title: "Gemini first", detail: "Gemini 3.5 Flash-Lite, then Groq GPT-OSS 120B." },
  { provider: "groq", order: ["groq", "gemini"], title: "Groq first", detail: "Groq GPT-OSS 120B, then Gemini 3.5 Flash-Lite." },
];

export default function ModelRoutingControl() {
  const [order, setOrder] = useState<Order>(["gemini", "groq"]);
  const [usage, setUsage] = useState<UsageByProvider>(emptyUsage);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/model-routing", { cache: "no-store" }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not load model priority.");
      setOrder(data.order);
      setUsage(data.usage);
    }).catch(() => setMessage("Could not load the current setting.")).finally(() => setLoading(false));
  }, []);

  async function save(next: Order) {
    const previous = order;
    setOrder(next);
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/model-routing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order: next }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save the setting.");
      setOrder(data.order);
      setMessage("Model priority saved.");
    } catch (error) {
      setOrder(previous);
      setMessage(error instanceof Error ? error.message : "Could not save the setting.");
    } finally { setSaving(false); }
  }

  return <section className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" aria-busy={loading || saving}>
    <div className="mb-4"><h2 className="text-lg font-semibold">Model priority</h2><p className="mt-1 text-sm text-muted-foreground">Choose which provider serves AI requests first. The other provider is tried if the first fails.</p></div>
    <div className="grid gap-3 sm:grid-cols-2">{options.map((option) => {
      const selected = order[0] === option.order[0];
      const providerUsage = usage[option.provider];
      const requestPercent = Math.min(100, Math.round(providerUsage.requests / providerUsage.limit * 100));
      const tokenPercent = providerUsage.tokensMinuteLimit ? Math.min(100, Math.round(providerUsage.tokensMinute / providerUsage.tokensMinuteLimit * 100)) : 0;
      return <button key={option.title} type="button" disabled={loading || saving} aria-pressed={selected} onClick={() => { if (!selected) void save(option.order); }} className={`rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${selected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
        <span className="flex items-center justify-between gap-3"><span className="font-semibold">{option.title}</span><span aria-hidden="true" className={`grid size-5 place-items-center rounded-full border ${selected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40"}`}>{selected ? "\u2713" : ""}</span></span>
        <span className="mt-2 block text-sm text-muted-foreground">{option.detail}</span>
        <span className="mt-4 block text-xs text-muted-foreground">{providerUsage.model}</span>
        <span className="mt-2 flex items-center justify-between gap-3 text-sm"><span className="font-medium text-foreground">{providerUsage.requests.toLocaleString()} / {providerUsage.limit.toLocaleString()} requests today</span><span className="tabular-nums text-muted-foreground">{requestPercent}%</span></span>
        <span role="progressbar" aria-label={`${option.title} daily request reference usage`} aria-valuemin={0} aria-valuemax={providerUsage.limit} aria-valuenow={Math.min(providerUsage.requests, providerUsage.limit)} className="mt-2 block h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${requestPercent}%` }} /></span>
        <span className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm"><span className="font-medium text-foreground">{providerUsage.tokensMinute.toLocaleString()} {providerUsage.tokenMetric === "input" ? "input tokens" : "tokens"} in last minute{providerUsage.tokensMinuteLimit ? ` / ${providerUsage.tokensMinuteLimit.toLocaleString()} reference` : ""}</span>{providerUsage.tokensMinuteLimit !== null && <span className="tabular-nums text-muted-foreground">{tokenPercent}%</span>}</span>
        {providerUsage.tokensMinuteLimit !== null && <span role="progressbar" aria-label={`${option.title} per-minute token reference usage`} aria-valuemin={0} aria-valuemax={providerUsage.tokensMinuteLimit} aria-valuenow={Math.min(providerUsage.tokensMinute, providerUsage.tokensMinuteLimit)} className="mt-2 block h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${tokenPercent}%` }} /></span>}
        {providerUsage.tokensDayLimit !== null && <span className="mt-2 block text-xs text-muted-foreground">{providerUsage.tokensToday.toLocaleString()} / {providerUsage.tokensDayLimit.toLocaleString()} tokens today (reference)</span>}
      </button>;
    })}</div>
    <p className="mt-3 min-h-5 text-sm text-muted-foreground" role="status">{saving ? "Saving..." : message}</p>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Request totals count DocChat attempts since database midnight. Token totals come from successful DocChat responses; the minute meter covers the last 60 seconds. Groq’s 8K TPM / 200K TPD are published free-tier references. Gemini confirms input TPM limits but does not publish one fixed free-tier cap for every project, so its meter shows observed usage without inventing a percentage. Project limits can differ, and other apps sharing the projects are not included. <a className="underline underline-offset-2" href="https://aistudio.google.com/rate-limit" target="_blank" rel="noreferrer">Check Gemini’s active limit</a> · <a className="underline underline-offset-2" href="https://console.groq.com/docs/rate-limits" target="_blank" rel="noreferrer">Groq rate limits</a>.</p>
  </section>;
}

"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, RotateCcw, Save } from "lucide-react";

type Provider = "gemini" | "groq" | "openrouter";
type Order = [Provider, Provider, Provider];
type Usage = {
  requests: number;
  lastSuccessfulAt: string | null;
  limit: number | null;
  model: string;
  tokensMinute: number;
  tokensToday: number;
  tokensMinuteLimit: number | null;
  tokensDayLimit: number | null;
  tokenMetric: "input" | "total";
};
type UsageByProvider = Record<Provider, Usage>;
type OpenRouterKeyUsage =
  | { configured: false }
  | { configured: true; available: false }
  | {
      configured: true;
      available: true;
      limitUsd: number | null;
      remainingUsd: number | null;
      usageTodayUsd: number | null;
      limitReset: string | null;
      freeModelRequests: { used: number; limit: number; remaining: number } | null;
      effectiveBudget: { limitUsd: number | null; remainingUsd: number | null; resetInterval: string | null } | null;
    };
type GroqRateLimitSnapshot = {
  requestLimit: number | null;
  requestsRemaining: number | null;
  requestReset: string | null;
  tokenLimit: number | null;
  tokensRemaining: number | null;
  tokenReset: string | null;
  updatedAt: string;
} | null;

const defaultOrder: Order = ["gemini", "groq", "openrouter"];
const providerInfo: Record<Provider, { name: string; shortName: string; description: string }> = {
  gemini: { name: "Google Gemini", shortName: "Gemini", description: "Google AI models" },
  groq: { name: "Groq", shortName: "Groq", description: "Fast inference models" },
  openrouter: { name: "OpenRouter", shortName: "OpenRouter", description: "Llama 3.3 70B · Free" },
};
const emptyUsage: UsageByProvider = {
  gemini: { requests: 0, lastSuccessfulAt: null, limit: 500, model: "gemini-3.5-flash-lite", tokensMinute: 0, tokensToday: 0, tokensMinuteLimit: null, tokensDayLimit: null, tokenMetric: "input" },
  groq: { requests: 0, lastSuccessfulAt: null, limit: 100, model: "openai/gpt-oss-120b", tokensMinute: 0, tokensToday: 0, tokensMinuteLimit: 8000, tokensDayLimit: 200000, tokenMetric: "total" },
  openrouter: { requests: 0, lastSuccessfulAt: null, limit: null, model: "meta-llama/llama-3.3-70b-instruct:free", tokensMinute: 0, tokensToday: 0, tokensMinuteLimit: null, tokensDayLimit: null, tokenMetric: "total" },
};

function sameOrder(left: Order, right: Order) {
  return left.every((provider, index) => provider === right[index]);
}

function UsageProgress({ used, limit, label }: { used: number; limit: number | null; label: string }) {
  if (limit === null || limit <= 0) return null;
  const percent = Math.min(100, Math.max(0, (used / limit) * 100));
  return <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/70" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
    <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${percent}%` }} />
  </div>;
}

function parseDurationSeconds(value: string | null) {
  if (!value) return null;
  const pattern = /(\d+(?:\.\d+)?)(ms|s|m|h|d)/g;
  const units: Record<string, number> = { ms: 0.001, s: 1, m: 60, h: 3600, d: 86400 };
  let total = 0;
  let matched = false;
  for (const part of value.matchAll(pattern)) {
    matched = true;
    total += Number(part[1]) * units[part[2]];
  }
  return matched ? total : null;
}

function liveReset(value: string | null, updatedAt: string | undefined, now: number) {
  const duration = parseDurationSeconds(value);
  const sampledAt = updatedAt ? Date.parse(updatedAt) : NaN;
  if (duration === null || !Number.isFinite(sampledAt)) {
    return { text: value || "Not reported", expired: false };
  }
  const remaining = Math.max(0, Math.ceil(duration - Math.max(0, now - sampledAt) / 1000));
  if (remaining === 0) return { text: "reset passed · waiting for a new sample", expired: true };
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  const text = days ? `${days}d${hours ? `${hours}h` : ""}`
    : hours ? `${hours}h${minutes ? `${minutes}m` : ""}`
    : minutes ? `${minutes}m${seconds}s`
    : `${seconds}s`;
  return { text, expired: false };
}

function snapshotAge(updatedAt: string, now: number) {
  const sampledAt = Date.parse(updatedAt);
  if (!Number.isFinite(sampledAt)) return "sample time unavailable";
  const seconds = Math.max(0, Math.floor((now - sampledAt) / 1000));
  if (seconds < 10) return "sampled just now";
  if (seconds < 60) return `sampled ${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `sampled ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `sampled ${hours}h ${minutes % 60}m ago`;
}

export default function ModelRoutingControl() {
  const [order, setOrder] = useState<Order>(defaultOrder);
  const [savedOrder, setSavedOrder] = useState<Order>(defaultOrder);
  const [usage, setUsage] = useState<UsageByProvider>(emptyUsage);
  const [openrouterKeyUsage, setOpenrouterKeyUsage] = useState<OpenRouterKeyUsage>({ configured: false });
  const [groqRateLimitSnapshot, setGroqRateLimitSnapshot] = useState<GroqRateLimitSnapshot>(null);
  const [now, setNow] = useState(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const dirty = !sameOrder(order, savedOrder);

  useEffect(() => {
    let active = true;
    let initialized = false;
    const refresh = async () => {
      try {
        const response = await fetch("/api/admin/model-routing", { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Could not load provider routing.");
        if (!active) return;
        if (!initialized) {
          const nextOrder = data.order as Order;
          setOrder(nextOrder);
          setSavedOrder(nextOrder);
          initialized = true;
        }
        setUsage(data.usage);
        setOpenrouterKeyUsage(data.openrouterKeyUsage);
        setGroqRateLimitSnapshot(data.groqRateLimitSnapshot || null);
      } catch (error) {
        if (active && !initialized) setMessage(error instanceof Error ? error.message : "Could not load provider routing.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void refresh();
    const refreshTimer = window.setInterval(() => void refresh(), 30_000);
    const clockTimer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      window.clearInterval(clockTimer);
    };
  }, []);

  function move(providerIndex: number, direction: -1 | 1) {
    const targetIndex = providerIndex + direction;
    if (targetIndex < 0 || targetIndex >= order.length) return;
    const next = [...order] as Order;
    [next[providerIndex], next[targetIndex]] = [next[targetIndex], next[providerIndex]];
    setOrder(next);
    setMessage("");
  }

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/model-routing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save provider order.");
      const nextOrder = data.order as Order;
      setOrder(nextOrder);
      setSavedOrder(nextOrder);
      setMessage("Provider order saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save provider order.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-busy={loading || saving}>
      <div className="border-b border-border bg-gradient-to-br from-primary/[0.07] via-transparent to-transparent p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">AI configuration</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">Provider routing</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Set the order providers handle AI requests. If one fails before streaming starts, the next provider is tried.
            </p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${dirty ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"}`}>
            <span className={`size-1.5 rounded-full ${dirty ? "bg-amber-500" : "bg-emerald-500"}`} />
            {loading ? "Loading" : dirty ? "Unsaved changes" : "Active"}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">Fallback order</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">Move a provider up or down, then save your changes.</p>
          </div>
          <span className="text-xs text-muted-foreground">Requests today use database midnight.</span>
        </div>

        <div className="space-y-2.5">
          {order.map((provider, index) => {
            const info = providerInfo[provider];
            const metrics = usage[provider];
            const position = index === 0 ? "Primary" : `Fallback ${index}`;

            return (
              <article key={provider} className={`rounded-xl border p-3.5 transition-colors sm:p-4 ${index === 0 ? "border-primary/40 bg-primary/[0.035]" : "border-border bg-background/50"}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-sm font-semibold ${index === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold">{info.name}</h4>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${index === 0 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>{position}</span>
                      </div>
                      <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground" title={metrics.model}>{metrics.model}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <button type="button" onClick={() => move(index, -1)} disabled={loading || saving || index === 0} aria-label={`Move ${info.shortName} up`} title="Move up" className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35">
                      <ArrowUp className="size-4" />
                    </button>
                    <button type="button" onClick={() => move(index, 1)} disabled={loading || saving || index === order.length - 1} aria-label={`Move ${info.shortName} down`} title="Move down" className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35">
                      <ArrowDown className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 border-t border-border/70 pt-3 sm:grid-cols-3">
                  <div className="rounded-lg bg-muted/45 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-muted-foreground">Requests today{metrics.limit === null ? " · no fixed cap" : provider === "gemini" ? " · reference cap" : ""}</span>
                      <span className="font-medium tabular-nums text-foreground">
                        {metrics.requests.toLocaleString()}{metrics.limit === null ? "" : ` / ${metrics.limit.toLocaleString()}`}
                      </span>
                    </div>
                    {metrics.limit !== null && <UsageProgress used={metrics.requests} limit={metrics.limit} label={`${info.shortName} project requests today`} />}
                    {metrics.limit === null && <p className="mt-1 text-[10px] text-muted-foreground">Free-model quota is shown below; this count is usage from this project only.</p>}
                  </div>
                  <div className="rounded-lg bg-muted/45 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-muted-foreground">Total tokens today</span>
                      <span className="font-medium tabular-nums text-foreground">{metrics.tokensToday.toLocaleString()}</span>
                    </div>
                    {metrics.tokensDayLimit !== null && <div className="mt-1 text-[10px] text-muted-foreground">Reference: {metrics.tokensDayLimit.toLocaleString()} tokens</div>}
                  </div>
                  <div className="rounded-lg bg-muted/45 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-muted-foreground">{metrics.tokenMetric === "input" ? "Input tokens" : "Total tokens"} · last minute</span>
                      <span className="font-medium tabular-nums text-foreground">
                        {metrics.tokensMinute.toLocaleString()}{metrics.tokensMinuteLimit === null ? "" : ` / ${metrics.tokensMinuteLimit.toLocaleString()}`}
                      </span>
                    </div>
                    <UsageProgress used={metrics.tokensMinute} limit={metrics.tokensMinuteLimit} label={`${info.shortName} tokens used this minute`} />
                  </div>
                </div>
                {provider === "openrouter" && <OpenRouterBudget usage={openrouterKeyUsage} />}
                {provider === "groq" && <GroqQuota snapshot={groqRateLimitSnapshot} lastSuccessfulAt={metrics.lastSuccessfulAt} now={now} />}
                {provider === "gemini" && <GeminiQuota usage={metrics} />}
              </article>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-h-5 text-sm text-muted-foreground" role="status" aria-live="polite">{saving ? "Saving provider order…" : message}</p>
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => { setOrder(savedOrder); setMessage(""); }} disabled={loading || saving || !dirty} className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45">
              <RotateCcw className="size-3.5" /> Reset
            </button>
            <button type="button" onClick={() => void save()} disabled={loading || saving || !dirty} className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45">
              {saving ? <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" /> : <Save className="size-3.5" />}
              {saving ? "Saving" : "Save order"}
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Project request and token totals include successful user chat and comparison traffic plus provider attempts. OpenRouter free-model request limits and key spend are shared across every app using the same API key.</p>
      </div>
    </section>
  );
}

function GroqQuota({ snapshot, lastSuccessfulAt, now }: { snapshot: GroqRateLimitSnapshot; lastSuccessfulAt: string | null; now: number }) {
  const number = (value: number | null) => value === null ? "Not reported" : value.toLocaleString();
  const requestReset = liveReset(snapshot?.requestReset ?? null, snapshot?.updatedAt, now);
  const tokenReset = liveReset(snapshot?.tokenReset ?? null, snapshot?.updatedAt, now);
  const tokenSampleIsCurrent = !!snapshot && !tokenReset.expired;
  const successfulAfterSample = !!snapshot && !!lastSuccessfulAt && Date.parse(lastSuccessfulAt) > Date.parse(snapshot.updatedAt) + 30_000;
  return <div className="mt-2 rounded-lg border border-border bg-background/70 px-3 py-3">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <p className="text-xs font-semibold">Groq organization limits</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">Shared across keys in your Groq organization · values from the latest successful Groq response</p>
      </div>
      <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">{snapshot ? snapshotAge(snapshot.updatedAt, now) : "Waiting for first response"}</span>
    </div>
    <p className="mt-2 text-[10px] leading-4 text-muted-foreground">
      {successfulAfterSample
        ? `The latest successful Groq response was ${snapshotAge(lastSuccessfulAt!, now).replace("sampled ", "")} ago, but its quota headers were not saved.`
        : lastSuccessfulAt
          ? `Last successful Groq response in this app: ${snapshotAge(lastSuccessfulAt, now).replace("sampled ", "")} ago. Chats handled by another provider do not refresh this sample.`
          : "No successful Groq response has been recorded in this app yet."}
    </p>
    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Request quota status</span><span className="mt-0.5 block font-semibold tabular-nums">{!snapshot ? "No Groq quota sample yet" : requestReset.expired ? "Last sample’s reset time has passed" : `Last sample resets in ${requestReset.text}`}</span><span className="mt-1 block text-[10px] text-muted-foreground">Last observed limit: {number(snapshot?.requestLimit ?? null)} requests per day</span></div>
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Tokens remaining this minute</span><span className="mt-0.5 block font-semibold tabular-nums">{tokenSampleIsCurrent && snapshot ? `${number(snapshot.tokensRemaining)}${snapshot.tokenLimit === null ? "" : ` / ${snapshot.tokenLimit.toLocaleString()}`}` : "No current sample"}</span><span className="mt-1 block text-[10px] text-muted-foreground">{!snapshot ? "Waiting for a successful Groq response" : tokenReset.expired ? "Last sample’s token window has passed" : `Last sample resets in ${tokenReset.text}`}</span></div>
    </div>
    <p className="mt-2 text-[10px] leading-4 text-muted-foreground">Groq does not include organization spend totals in these response headers. <a className="font-medium text-primary underline-offset-2 hover:underline" href="https://console.groq.com/docs/spend-limits" target="_blank" rel="noreferrer">View Groq spend limits</a></p>
  </div>;
}

function GeminiQuota({ usage }: { usage: Usage }) {
  return <div className="mt-2 rounded-lg border border-border bg-background/70 px-3 py-3">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <p className="text-xs font-semibold">Gemini project quota & usage</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">Active limits vary by project, model, and tier</p>
      </div>
      <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">Provider dashboard</span>
    </div>
    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Account-wide usage</span><span className="mt-0.5 block font-semibold">Not available through the Gemini API</span></div>
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Current quota</span><span className="mt-0.5 block font-semibold">Check active project limits</span></div>
    </div>
    <div className="mt-2 rounded-md bg-muted/50 px-2.5 py-2 text-xs">
      <div className="flex items-center justify-between gap-3"><span className="text-[10px] text-muted-foreground">This app · requests against configured reference</span><span className="font-semibold tabular-nums">{usage.requests.toLocaleString()} / {usage.limit?.toLocaleString() ?? "No reference"}</span></div>
    </div>
    <p className="mt-2 text-[10px] leading-4 text-muted-foreground">Project requests and tokens used by this app are shown above. Google provides active quota and account usage in AI Studio. <a className="font-medium text-primary underline-offset-2 hover:underline" href="https://aistudio.google.com/usage?timeRange=last-28-days&tab=rate-limit" target="_blank" rel="noreferrer">Open Gemini usage & limits</a></p>
  </div>;
}

function OpenRouterBudget({ usage }: { usage: OpenRouterKeyUsage }) {
  if (!usage.configured) {
    return <div className="mt-2 rounded-lg border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">Set OPENROUTER_API_KEY to load the live key budget.</div>;
  }
  if (!usage.available) {
    return <div className="mt-2 rounded-lg border border-border bg-muted/35 px-3 py-2.5 text-xs text-muted-foreground">OpenRouter key budget is temporarily unavailable.</div>;
  }

  const budgetLimit = usage.effectiveBudget?.limitUsd ?? usage.limitUsd;
  const budgetRemaining = usage.effectiveBudget?.remainingUsd ?? usage.remainingUsd;
  const resetWindow = usage.effectiveBudget?.resetInterval ?? usage.limitReset;
  const money = (value: number | null) => value === null ? "Not set" : `$${value.toFixed(2)}`;

  return <div className="mt-2 rounded-lg border border-border bg-background/70 px-3 py-3">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <p className="text-xs font-semibold">OpenRouter free tier & key budget</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">Account-wide limits shared across apps using this API key</p>
      </div>
      <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">{resetWindow ? `${resetWindow} reset` : "No reset window"}</span>
    </div>
    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Spend today</span><span className="mt-0.5 block font-semibold tabular-nums">{money(usage.usageTodayUsd)}</span></div>
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Budget remaining</span><span className="mt-0.5 block font-semibold tabular-nums">{budgetRemaining === null ? "No key cap" : `${money(budgetRemaining)}${budgetLimit === null ? "" : ` / ${money(budgetLimit)}`}`}</span></div>
    </div>
    <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Free-model requests today (UTC)</span><span className="mt-0.5 block font-semibold tabular-nums">{usage.freeModelRequests ? `${usage.freeModelRequests.used.toLocaleString()} / ${usage.freeModelRequests.limit.toLocaleString()}` : "Not reported"}</span>{usage.freeModelRequests && <UsageProgress used={usage.freeModelRequests.used} limit={usage.freeModelRequests.limit} label="OpenRouter free-model requests used today" />}</div>
      <div className="rounded-md bg-muted/50 px-2.5 py-2"><span className="block text-[10px] text-muted-foreground">Free-model requests remaining</span><span className="mt-0.5 block font-semibold tabular-nums">{usage.freeModelRequests ? usage.freeModelRequests.remaining.toLocaleString() : "Not reported"} <span className="font-normal text-muted-foreground">· 20/min public cap</span></span></div>
    </div>
  </div>;
}

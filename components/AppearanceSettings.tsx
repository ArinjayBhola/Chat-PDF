"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import { Check, RotateCcw, Sun, Moon } from "lucide-react";

type Palette = { background: string; sidebar: string; border: string; muted: string; primary: string };
type Appearance = { light: Palette; dark: Palette; blur: number; opacity: number; radius: number };
const defaults: Appearance = {
  light: { background: "#F8FAFD", sidebar: "#EEF3FA", border: "#D6E0EF", muted: "#52647D", primary: "#3158A5" },
  dark: { background: "#0E1726", sidebar: "#131E30", border: "#2A3A54", muted: "#AAB9D0", primary: "#91B7FF" },
  blur: 18, opacity: 82, radius: 12,
};
const fields: Array<{ key: keyof Palette; label: string; variable: string }> = [
  { key: "background", label: "Background", variable: "--background" },
  { key: "sidebar", label: "Sidebar", variable: "--sidebar" },
  { key: "border", label: "Border", variable: "--border" },
  { key: "muted", label: "Muted text", variable: "--muted-foreground" },
  { key: "primary", label: "Primary", variable: "--primary" },
];
const storageKey = "docchat-appearance-v1";
const validHex = /^#[0-9a-fA-F]{6}$/;

function contrast(a: string, b: string) {
  const luminance = (hex: string) => {
    const values = hex.slice(1).match(/.{2}/g)!.map((v) => parseInt(v, 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function apply(value: Appearance, mode: "light" | "dark") {
  const root = document.documentElement;
  const palette = value[mode];
  for (const field of fields) root.style.setProperty(field.variable, palette[field.key]);
  const foreground = contrast("#18181B", palette.background) >= contrast("#FAFAFA", palette.background) ? "#18181B" : "#FAFAFA";
  const primaryForeground = contrast("#18181B", palette.primary) >= contrast("#FAFAFA", palette.primary) ? "#18181B" : "#FAFAFA";
  const sidebarForeground = contrast("#18181B", palette.sidebar) >= contrast("#FAFAFA", palette.sidebar) ? "#18181B" : "#FAFAFA";
  root.style.setProperty("--foreground", foreground);
  root.style.setProperty("--card-foreground", foreground);
  root.style.setProperty("--popover-foreground", foreground);
  root.style.setProperty("--primary-foreground", primaryForeground);
  root.style.setProperty("--sidebar-foreground", sidebarForeground);
  root.style.setProperty("--card", palette.background);
  root.style.setProperty("--popover", palette.background);
  root.style.setProperty("--input", palette.border);
  root.style.setProperty("--glass-blur", `${value.blur}px`);
  root.style.setProperty("--glass-opacity", String(value.opacity / 100));
  root.style.setProperty("--radius", `${value.radius}px`);
}

function readSaved(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null") as Partial<Appearance> | null;
    if (!saved) return defaults;
    const legacy: Record<"light" | "dark", Palette> = {
      light: { background: "#FFFFFF", sidebar: "#F7F7F8", border: "#E4E4E7", muted: "#71717A", primary: "#18181B" },
      dark: { background: "#09090B", sidebar: "#111113", border: "#27272A", muted: "#A1A1AA", primary: "#FAFAFA" },
    };
    const safePalette = (input: Partial<Palette> | undefined, base: Palette, previous: Palette): Palette => {
      const value = (key: keyof Palette) => {
        const color = input?.[key];
        if (!validHex.test(color || "")) return base[key];
        return color!.toUpperCase() === previous[key] ? base[key] : color!.toUpperCase();
      };
      return { background: value("background"), sidebar: value("sidebar"), border: value("border"), muted: value("muted"), primary: value("primary") };
    };
    return { light: safePalette(saved.light, defaults.light, legacy.light), dark: safePalette(saved.dark, defaults.dark, legacy.dark), blur: Math.min(32, Math.max(0, saved.blur ?? defaults.blur)), opacity: Math.min(100, Math.max(45, saved.opacity ?? defaults.opacity)), radius: Math.min(24, Math.max(4, saved.radius ?? defaults.radius)) };
  } catch { return defaults; }
}

export default function AppearanceSettings() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [settings, setSettings] = useState<Appearance>(defaults);
  const [ready, setReady] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const mode = (resolvedTheme ?? theme) === "dark" ? "dark" : "light";

  useEffect(() => { setSettings(readSaved()); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(storageKey, JSON.stringify(settings));
    apply(settings, mode);
  }, [settings, mode, ready]);

  const updatePalette = (modeKey: "light" | "dark", key: keyof Palette, value: string) => {
    setDrafts((current) => ({ ...current, [`${modeKey}.${key}`]: value }));
    if (!validHex.test(value)) return;
    setSettings((current) => ({ ...current, [modeKey]: { ...current[modeKey], [key]: value.toUpperCase() } }));
  };
  const activePalette = settings[mode];
  const contrastWarning = useMemo(() => contrast(activePalette.muted, activePalette.background) < 4.5 || contrast(activePalette.primary, activePalette.background) < 4.5, [activePalette]);
  const resetPalette = (which: "light" | "dark") => {
    setSettings((current) => ({ ...current, [which]: defaults[which] }));
    setDrafts((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith(`${which}.`))));
  };
  const resetAll = () => { setSettings(defaults); setDrafts({}); setTheme("light"); };

  return <section aria-labelledby="appearance-title" className="mx-auto w-full max-w-6xl px-4 pb-8 pt-4 sm:px-6">
    <div className="glass-surface rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 id="appearance-title" className="text-xl font-semibold tracking-tight">Appearance</h2><p className="mt-1 text-sm text-muted-foreground">Choose a theme for DocChat.</p></div>
        <button type="button" onClick={resetAll} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"><RotateCcw size={14}/> Reset</button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {(["light", "dark"] as const).map((which) => <button key={which} type="button" aria-pressed={mode === which} onClick={() => { apply(settings, which); setTheme(which); }} className={`rounded-xl border p-3 text-left transition-colors ${mode === which ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-muted-foreground"}`}>
          <div className="overflow-hidden rounded-lg border" style={{ backgroundColor: settings[which].background, color: settings[which].primary, borderColor: settings[which].border }}>
            <div className="flex h-20"><div className="w-1/4 border-r p-2" style={{ backgroundColor: settings[which].sidebar, borderColor: settings[which].border }}><div className="mb-2 h-2 w-8 rounded bg-current opacity-70"/><div className="h-1.5 w-full rounded bg-current opacity-15"/><div className="mt-1.5 h-1.5 w-4/5 rounded bg-current opacity-15"/></div><div className="flex-1 p-3"><div className="h-2 w-1/2 rounded bg-current opacity-20"/><div className="ml-auto mt-3 h-4 w-2/3 rounded-md" style={{ backgroundColor: settings[which].sidebar }}/><div className="mt-2 h-2 w-4/5 rounded bg-current opacity-10"/></div></div>
          </div><div className="mt-2 flex items-center justify-between text-sm font-medium"><span className="inline-flex items-center gap-2">{which === "light" ? <Sun size={15}/> : <Moon size={15}/>} {which === "light" ? "Light mode" : "Dark mode"}</span>{mode === which && <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Check size={14}/> Active</span>}</div>
        </button>)}
      </div>

      <details className="mt-4 rounded-xl border border-border bg-background/50">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium marker:content-none [&::-webkit-details-marker]:hidden">
          <span>Advanced appearance <span className="ml-2 hidden text-xs font-normal text-muted-foreground sm:inline">Palettes, glass and preview</span></span>
          <span aria-hidden="true" className="text-lg leading-none text-muted-foreground">+</span>
        </summary>
        <div className="border-t border-border p-3 sm:p-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {(["light", "dark"] as const).map((which) => <div key={which} className="rounded-xl border border-border p-4">
          <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">{which === "light" ? "Light mode palette" : "Dark mode palette"}</h3><button type="button" onClick={() => resetPalette(which)} className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Reset palette</button></div>
          <div className="space-y-3">{fields.map((field) => { const id = `${which}.${field.key}`; const displayed = drafts[id] ?? settings[which][field.key]; const invalid = !validHex.test(displayed); return <div key={field.key} className="grid grid-cols-[minmax(0,1fr)_42px_120px] items-center gap-3"><label htmlFor={`${id}-hex`} className="text-sm">{field.label}</label><input aria-label={`${which} ${field.label} color picker`} type="color" value={validHex.test(displayed) ? displayed : settings[which][field.key]} onChange={(event) => updatePalette(which, field.key, event.target.value)} className="h-9 w-10 cursor-pointer rounded-md border border-border bg-transparent p-1"/><input id={`${id}-hex`} value={displayed} onChange={(event) => updatePalette(which, field.key, event.target.value)} onBlur={() => { if (!validHex.test(displayed)) setDrafts((current) => { const next = { ...current }; delete next[id]; return next; }); }} aria-invalid={invalid} className="h-9 w-full rounded-lg border border-input bg-background px-2 font-mono text-xs uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring"/></div>; })}</div>
          {Object.entries(drafts).some(([key, value]) => key.startsWith(`${which}.`) && !validHex.test(value)) && <p role="alert" className="mt-3 text-xs text-red-700 dark:text-red-300">Enter a six digit hex value such as #18181B. The previous valid color remains in use.</p>}
          {which === mode && contrastWarning && <p role="status" className="mt-3 text-xs text-amber-700 dark:text-amber-300">Some text colors may be difficult to read against this background. Check contrast before using this palette.</p>}
        </div>)}
      </div>

      <div className="mt-4 grid gap-5 rounded-xl border border-border p-4 sm:grid-cols-3">
        {[{ key: "blur", label: "Backdrop blur", suffix: "px", max: 32 }, { key: "opacity", label: "Glass opacity", suffix: "%", max: 100 }, { key: "radius", label: "Corner radius", suffix: "px", max: 24 }].map((control) => <label key={control.key} className="block text-sm font-medium">{control.label}<span className="float-right font-mono text-xs text-muted-foreground">{settings[control.key as "blur" | "opacity" | "radius"]}{control.suffix}</span><input type="range" min={control.key === "opacity" ? 45 : control.key === "radius" ? 4 : 0} max={control.max} value={settings[control.key as "blur" | "opacity" | "radius"]} onChange={(event) => setSettings((current) => ({ ...current, [control.key]: Number(event.target.value) }))} className="mt-3 block w-full accent-current"/></label>)}
      </div>

      <div className="mt-4"><h3 className="text-sm font-semibold">Live preview</h3><div className="mt-2 overflow-hidden rounded-xl border border-border" style={{ borderRadius: settings.radius }}><div className="flex min-h-40" style={{ backgroundColor: activePalette.background, color: activePalette.primary }}><div className="w-1/3 max-w-44 border-r p-4" style={{ backgroundColor: activePalette.sidebar, borderColor: activePalette.border }}><p className="text-xs font-semibold">Workspace</p><p className="mt-3 rounded-md px-2 py-1.5 text-xs" style={{ backgroundColor: activePalette.background }}>Documents</p><p className="mt-2 px-2 text-xs" style={{ color: activePalette.muted }}>Recent chats</p></div><div className="flex-1 p-4 sm:p-5"><div className="flex items-center justify-between"><p className="text-sm font-semibold">A focused workspace</p><button type="button" className="rounded-lg px-3 py-2 text-xs font-medium" style={{ backgroundColor: activePalette.primary, color: activePalette.background }}>New chat</button></div><div className="mt-4 rounded-xl border p-3 text-xs" style={{ borderColor: activePalette.border, borderRadius: settings.radius, backgroundColor: `color-mix(in srgb, ${activePalette.background} ${settings.opacity}%, transparent)`, backdropFilter: `blur(${settings.blur}px)` }}>Glass surface · Conversation preview</div><div className="mt-3 rounded-lg border px-3 py-2 text-xs" style={{ borderColor: activePalette.border, color: activePalette.muted }}>Ask your document a question…</div></div></div></div></div>
        </div>
      </details>
    </div>
  </section>;
}

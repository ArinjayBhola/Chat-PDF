export type Palette = { background: string; sidebar: string; border: string; muted: string; primary: string };
export type Appearance = { light: Palette; dark: Palette; blur: number; opacity: number; radius: number };

export const appearanceStorageKey = "docchat-appearance-v1";
export const validHex = /^#[0-9a-fA-F]{6}$/;
export const appearanceDefaults: Appearance = {
  light: { background: "#F8FAFD", sidebar: "#EEF3FA", border: "#D6E0EF", muted: "#52647D", primary: "#3158A5" },
  dark: { background: "#0E1726", sidebar: "#131E30", border: "#2A3A54", muted: "#AAB9D0", primary: "#91B7FF" },
  blur: 18,
  opacity: 82,
  radius: 12,
};

export function contrastRatio(a: string, b: string) {
  const luminance = (hex: string) => {
    const values = hex.slice(1).match(/.{2}/g)!.map((value) => parseInt(value, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

export function applyAppearance(value: Appearance, mode: "light" | "dark") {
  const root = document.documentElement;
  const palette = value[mode];
  root.style.setProperty("--background", palette.background);
  root.style.setProperty("--sidebar", palette.sidebar);
  root.style.setProperty("--border", palette.border);
  root.style.setProperty("--muted-foreground", palette.muted);
  root.style.setProperty("--primary", palette.primary);
  const readableText = (background: string) => contrastRatio("#17243A", background) >= contrastRatio("#F8FAFD", background) ? "#17243A" : "#F8FAFD";
  const foreground = readableText(palette.background);
  root.style.setProperty("--foreground", foreground);
  root.style.setProperty("--card", palette.background);
  root.style.setProperty("--card-foreground", foreground);
  root.style.setProperty("--popover", palette.background);
  root.style.setProperty("--popover-foreground", foreground);
  root.style.setProperty("--input", palette.border);
  root.style.setProperty("--sidebar-foreground", readableText(palette.sidebar));
  root.style.setProperty("--primary-foreground", readableText(palette.primary));
  root.style.setProperty("--sidebar-primary", palette.primary);
  root.style.setProperty("--sidebar-primary-foreground", readableText(palette.primary));
  root.style.setProperty("--glass-blur", `${value.blur}px`);
  root.style.setProperty("--glass-opacity", String(value.opacity / 100));
  root.style.setProperty("--radius", `${value.radius}px`);
}

export function readAppearance(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem(appearanceStorageKey) || "null") as Partial<Appearance> | null;
    if (!saved) return appearanceDefaults;
    const oldDefaults: Record<"light" | "dark", Palette> = {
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
    return {
      light: safePalette(saved.light, appearanceDefaults.light, oldDefaults.light),
      dark: safePalette(saved.dark, appearanceDefaults.dark, oldDefaults.dark),
      blur: Math.min(32, Math.max(0, saved.blur ?? appearanceDefaults.blur)),
      opacity: Math.min(100, Math.max(45, saved.opacity ?? appearanceDefaults.opacity)),
      radius: Math.min(24, Math.max(4, saved.radius ?? appearanceDefaults.radius)),
    };
  } catch {
    return appearanceDefaults;
  }
}

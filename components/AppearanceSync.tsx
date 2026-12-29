"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { applyAppearance, appearanceStorageKey, readAppearance } from "@/lib/appearance";

export default function AppearanceSync() {
  const { theme, resolvedTheme } = useTheme();
  const mode = (resolvedTheme ?? theme) === "dark" ? "dark" : "light";

  useEffect(() => {
    const settings = readAppearance();
    localStorage.setItem(appearanceStorageKey, JSON.stringify(settings));
    applyAppearance(settings, mode);
  }, [mode]);

  return null;
}

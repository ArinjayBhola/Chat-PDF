// UI REDESIGN
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MdLightMode, MdDarkMode } from "react-icons/md";
import { cn } from "@/lib/utils";
import { applyAppearance, readAppearance } from "@/lib/appearance";

type ThemeToggleProps = {
  className?: string;
  variant?: "default" | "sidebar";
};

export default function ThemeToggle({ className, variant = "default" }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const currentTheme = resolvedTheme ?? theme;
  const switchTheme = (next: "light" | "dark") => {
    applyAppearance(readAppearance(), next);
    setTheme(next);
  };
  const [mounted, setMounted] = useState(false);

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  const baseClasses =
    variant === "sidebar"
      ? "flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors"
      : "flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-secondary text-foreground hover:bg-accent transition-colors";

  const iconClasses =
    "h-4 w-4 text-foreground";

  if (!mounted) {
    return (
      <button type="button" onClick={() => switchTheme("dark")} aria-label="Switch to dark mode" className={cn(baseClasses, className)}>
        <MdDarkMode className={iconClasses} />
      </button>
    );
  }

  return (
    <button
      onClick={() => switchTheme(currentTheme === "dark" ? "light" : "dark")}
      className={cn(baseClasses, className)}
      aria-label={currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
      {currentTheme === "dark" ? <MdLightMode className={iconClasses} /> : <MdDarkMode className={iconClasses} />}
    </button>
  );
}

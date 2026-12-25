"use client";
import { Sun, Moon } from "lucide-react";
import { toggleAppearance } from "@/hooks/theme-transition";
import { usePreference } from "@/hooks/use-preference";

export function WorkspaceTheme() {
  const day = usePreference("cb-workspace-appearance", "day");
  const label = day ? "Switch to night" : "Switch to day";
  return (
    <button
      type="button"
      className="studio-theme"
      aria-label={label}
      title={label}
      onClick={() => toggleAppearance(day)}
    >
      {day ? <Moon key="moon" /> : <Sun key="sun" />}
    </button>
  );
}

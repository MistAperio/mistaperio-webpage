import type { ReactNode } from "react";
import type { ThemeMode } from "../lib/theme";
import { MonitorIcon, MoonIcon, SunIcon } from "./Icons";

const nextMode: Record<ThemeMode, ThemeMode> = {
  auto: "light",
  light: "dark",
  dark: "auto",
};

export function ThemeSwitch({
  themeMode,
  onChange,
}: {
  themeMode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}) {
  const Icon = themeMode === "dark" ? MoonIcon : themeMode === "light" ? SunIcon : MonitorIcon;

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="切换主题"
      title="切换主题"
      onClick={() => onChange(nextMode[themeMode])}
    >
      <Icon />
    </button>
  );
}

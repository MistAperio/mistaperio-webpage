import type { ReactNode } from "react";
import type { ThemeMode } from "../lib/theme";
import { MonitorIcon, MoonIcon, SunIcon } from "./Icons";

const themeOptions = [
  { mode: "auto", label: "跟随系统", icon: MonitorIcon },
  { mode: "light", label: "白天模式", icon: SunIcon },
  { mode: "dark", label: "夜晚模式", icon: MoonIcon },
] satisfies Array<{
  mode: ThemeMode;
  label: string;
  icon: () => ReactNode;
}>;

export function ThemeSwitch({
  themeMode,
  onChange,
}: {
  themeMode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
}) {
  return (
    <div className="theme-switch" aria-label="主题切换">
      {themeOptions.map((option) => {
        const Icon = option.icon;

        return (
          <button
            key={option.mode}
            type="button"
            aria-label={option.label}
            title={option.label}
            data-active={themeMode === option.mode ? "true" : "false"}
            onClick={() => onChange(option.mode)}
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}

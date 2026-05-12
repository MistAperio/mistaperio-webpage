import { links, studio } from "../content";
import type { ThemeMode } from "../lib/theme";
import { LogoFrame } from "./LogoFrame";
import { ThemeSwitch } from "./ThemeSwitch";

export function Header({
  themeMode,
  onThemeChange,
}: {
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
}) {
  return (
    <header className="site-header" data-reveal>
      <a className="brand-lockup" href="#top" aria-label="雾启工作室首页">
        <LogoFrame size="small" alt="" />
        <span className="brand-text">{studio.name}</span>
      </a>
      <nav className="top-nav" aria-label="主导航">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noreferrer" : undefined}
          >
            {link.label}
          </a>
        ))}
      </nav>
      <ThemeSwitch themeMode={themeMode} onChange={onThemeChange} />
    </header>
  );
}

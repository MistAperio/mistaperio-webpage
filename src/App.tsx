import { useEffect, useMemo, useState } from "react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Contact } from "./sections/Contact";
import { Focus } from "./sections/Focus";
import { Hero } from "./sections/Hero";
import { Intro } from "./sections/Intro";
import { Navigate } from "./sections/Navigate";
import { THEME_STORAGE_KEY, getStoredTheme, resolveTheme, type ThemeMode } from "./lib/theme";
import { useReveal } from "./lib/useReveal";

export function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => getStoredTheme());
  const resolvedTheme = useMemo(() => resolveTheme(themeMode), [themeMode]);

  useReveal();

  useEffect(() => {
    document.documentElement.dataset.themeMode = themeMode;
    document.documentElement.dataset.theme = resolvedTheme;
    localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [resolvedTheme, themeMode]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (getStoredTheme() === "auto") {
        document.documentElement.dataset.theme = resolveTheme("auto");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return (
    <>
      <Header themeMode={themeMode} onThemeChange={setThemeMode} />
      <main id="top">
        <Hero />
        <Intro />
        <Focus />
        <Navigate />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

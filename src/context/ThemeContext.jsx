import React, { useEffect, useState } from "react";
import { ThemeContext } from "./ThemeContextValue.js";
import { defaultTheme, themeMap, themes } from "./themePresets.js";
export { ThemeContext };

const luminance = (hex) => {
  const channels = hex.match(/[a-f\d]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
  const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
};

const contrastRatio = (first, second) => {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

export const ThemeProvider = ({ children }) => {
  const [themeId, setThemeId] = useState(() => {
    const savedTheme = localStorage.getItem("scrolla-theme");
    if (themeMap[savedTheme]) return savedTheme;
    if (savedTheme === "light") return "garden-day";
    return defaultTheme;
  });
  const selectedTheme = themeMap[themeId] || themeMap[defaultTheme];

  useEffect(() => {
    const root = document.documentElement;
    const [background, surface, accent, text, muted] = selectedTheme.colors;
    const dark = selectedTheme.mode === "dark";

    root.classList.toggle("dark", dark);
    root.dataset.theme = themeId;
    root.style.colorScheme = dark ? "dark" : "light";
    root.style.setProperty("--bg-primary", background);
    root.style.setProperty("--bg-secondary", surface);
    root.style.setProperty("--bg-card", selectedTheme.card || (dark ? "#202a23" : "#ffffff"));
    root.style.setProperty("--accent-primary", accent);
    root.style.setProperty("--accent-secondary", accent);
    const darkForeground = dark ? background : "#101112";
    const accentForeground = contrastRatio(accent, darkForeground) >= contrastRatio(accent, "#ffffff")
      ? darkForeground
      : "#ffffff";
    root.style.setProperty("--accent-foreground", accentForeground);
    root.style.setProperty("--text-primary", text);
    root.style.setProperty("--text-secondary", muted);
    root.style.setProperty("--border", dark ? "rgba(255,255,255,0.1)" : "rgba(28,38,28,0.12)");
    root.style.setProperty("--primary-color", accent);
    root.style.setProperty("--text-color", text);
    root.style.setProperty("--bg-color", background);
    localStorage.setItem("scrolla-theme", themeId);
  }, [selectedTheme, themeId]);

  const setTheme = (nextTheme) => {
    if (themeMap[nextTheme]) {
      setThemeId(nextTheme);
      return;
    }
    if (nextTheme === "dark" || nextTheme === "light") {
      const paletteName = themeId.slice(0, themeId.lastIndexOf("-"));
      const variant = nextTheme === "dark" ? "night" : "day";
      const matchingTheme = themeMap[`${paletteName}-${variant}`];
      if (matchingTheme) setThemeId(matchingTheme.id);
    }
  };

  const toggleTheme = () => {
    const nextMode = selectedTheme.mode === "dark" ? "light" : "dark";
    const paletteName = themeId.slice(0, themeId.lastIndexOf("-"));
    const variant = nextMode === "dark" ? "night" : "day";
    const matchingTheme = themeMap[`${paletteName}-${variant}`];
    if (matchingTheme) setThemeId(matchingTheme.id);
  };

  return (
    <ThemeContext.Provider value={{
      theme: selectedTheme.mode,
      themeId,
      themes,
      setTheme,
      toggleTheme,
      isDark: selectedTheme.mode === "dark",
    }}>
      {children}
    </ThemeContext.Provider>
  );
};
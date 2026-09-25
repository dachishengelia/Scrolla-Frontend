import { createContext } from "react";

export const ThemeContext = createContext({
  theme: "dark",
  themeId: "garden-night",
  themes: [],
  setTheme: () => {},
  toggleTheme: () => {},
  isDark: true,
});
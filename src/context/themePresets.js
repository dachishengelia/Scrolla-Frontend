export const themes = [
  { id: "garden-night", name: "Garden at night", mode: "dark", colors: ["#101713", "#1a241e", "#d5e6c5", "#f0f3ec", "#aab5a8"] },
  { id: "garden-day", name: "Garden daylight", mode: "light", colors: ["#ffffff", "#f1f5ed", "#557444", "#20271f", "#687264"] },
  { id: "scrolla-night", name: "Scrolla Original", mode: "dark", colors: ["#0d0d0f", "#1c1c1f", "#e8622a", "#f0ede8", "#9b9896"], card: "#1c1c1f" },
  { id: "scrolla-day", name: "Scrolla orange day", mode: "light", colors: ["#ffffff", "#f7f1eb", "#c94b1d", "#28211d", "#75685f"] },
  { id: "ocean-night", name: "Quiet ocean night", mode: "dark", colors: ["#101719", "#192528", "#8dc4bd", "#edf3f2", "#a1b4b2"] },
  { id: "ocean-day", name: "Quiet ocean day", mode: "light", colors: ["#ffffff", "#edf5f4", "#276b66", "#1d2928", "#687775"] },
  { id: "plum-night", name: "Plum dusk", mode: "dark", colors: ["#191419", "#261d26", "#d8a9c8", "#f4edf2", "#b7a8b4"] },
  { id: "plum-day", name: "Plum morning", mode: "light", colors: ["#ffffff", "#f5eef4", "#87516f", "#2b232a", "#766a73"] },
  { id: "sky-night", name: "Open sky night", mode: "dark", colors: ["#111720", "#1b2532", "#9cbbe0", "#eef2f8", "#aab6c6"] },
  { id: "sky-day", name: "Open sky day", mode: "light", colors: ["#ffffff", "#eff4fb", "#456a9e", "#202936", "#697589"] },
  { id: "rose-night", name: "Rosewood night", mode: "dark", colors: ["#191313", "#261c1c", "#dfa4a0", "#f4edeb", "#b8a8a5"] },
  { id: "rose-day", name: "Rosewood day", mode: "light", colors: ["#ffffff", "#f8efed", "#9e5550", "#302321", "#796b69"] },
  { id: "minimal-night", name: "Dark Minimalistic", mode: "dark", colors: ["#101112", "#1b1d20", "#f0f1f2", "#f2f3f4", "#aeb1b5"], card: "#242628" },
  { id: "minimal-day", name: "White Minimalistic", mode: "light", colors: ["#ffffff", "#f1f2f3", "#292c30", "#232629", "#666b70"], card: "#ffffff" },
];

export const themeMap = Object.fromEntries(themes.map((item) => [item.id, item]));
export const defaultTheme = "garden-night";
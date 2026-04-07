export const LIGHT_COLORS = {
  background: "#F6F8FC",
  surface: "#FFFFFF",
  surfaceMuted: "#EEF3FF",
  card: "#F9FBFF",
  primary: "#2F6BFF",
  primaryMuted: "#DCE7FF",
  accent: "#FF8A4C",
  accentSoft: "#FFE3D4",
  violet: "#7B61FF",
  violetSoft: "#E8E0FF",
  success: "#1DBA7A",
  successSoft: "#D9F7EC",
  danger: "#E45467",
  text: "#1B2430",
  textMuted: "#667085",
  border: "#E3E8F2",
  white: "#FFFFFF",
  shadow: "rgba(38, 51, 77, 0.08)"
};

export const DARK_COLORS = {
  background: "#0E1420",
  surface: "#151E2D",
  surfaceMuted: "#1B2638",
  card: "#111A28",
  primary: "#6EA8FF",
  primaryMuted: "#203863",
  accent: "#FF9D66",
  accentSoft: "#3B2A21",
  violet: "#A791FF",
  violetSoft: "#2C2447",
  success: "#44D39C",
  successSoft: "#17392E",
  danger: "#FF7C8F",
  text: "#F8FBFF",
  textMuted: "#A9B6C8",
  border: "#243248",
  white: "#FFFFFF",
  shadow: "rgba(0, 0, 0, 0.24)"
};

export const COLORS = LIGHT_COLORS;

export const getThemeColors = (themeMode = "light") =>
  themeMode === "dark" ? DARK_COLORS : LIGHT_COLORS;

export const TYPOGRAPHY = {
  display: 30,
  heading: 22,
  subheading: 16,
  body: 14,
  caption: 12
};

export const STORAGE_KEYS = {
  transactions: "expense-tracker-transactions",
  settings: "expense-tracker-settings",
  categories: "expense-tracker-categories"
};

export const DEFAULT_CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Subscriptions",
  "Shopping",
  "Health",
  "Savings",
  "Income",
  "Miscellaneous"
];

export const DEFAULT_SETTINGS = {
  currency: "INR",
  enableSmsAutomation: false,
  enableNotificationAutomation: false,
  themeMode: "light"
};

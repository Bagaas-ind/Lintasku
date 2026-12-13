export const palette = {
  ink: "#171A16",
  inkSoft: "#252A23",
  lime: "#C7F36B",
  limeDeep: "#789B35",
  canvas: "#F7F8F5",
  paper: "#FFFFFF",
  line: "#E8EBE3",
  muted: "#858B80",
  mutedDark: "#B8BEB2",
  danger: "#C94C43",
  dark: "#111410"
} as const;

export const themes = {
  light: { background: palette.canvas, surface: palette.paper, surfaceRaised: palette.paper, text: palette.ink, muted: palette.muted, border: palette.line, accent: palette.lime, danger: palette.danger },
  dark: { background: "#10130F", surface: "#191D17", surfaceRaised: "#22271F", text: "#F5F7F1", muted: "#A8B09F", border: "#30372C", accent: palette.lime, danger: "#FF7770" }
} as const;

export type ThemeName = keyof typeof themes;
export type AppTheme = (typeof themes)[ThemeName];

export const type = {
  display: 34,
  heading: 25,
  title: 18,
  body: 14,
  caption: 12,
  micro: 10
} as const;

export const radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;
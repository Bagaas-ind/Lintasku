export const themes = {
  light: { background:"#FFFFFF", surface:"#F5F6F3", surfaceRaised:"#FFFFFF", text:"#171914", muted:"#777D72", border:"#E6E9E2", accent:"#B7F34A", danger:"#D94B4B" },
  dark: { background:"#10110F", surface:"#1A1C19", surfaceRaised:"#222520", text:"#F4F6F0", muted:"#A0A69A", border:"#30342D", accent:"#B7F34A", danger:"#FF7777" }
} as const;
export type ThemeName = keyof typeof themes;
export type AppTheme = (typeof themes)[ThemeName];
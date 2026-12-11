import type { ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export const colors = {
  background: "#F3F7F2",
  surface: "#FFFFFF",
  surfaceMuted: "#E8F2EA",
  border: "#DDE8DF",
  primary: "#2F6B4F",
  primaryPressed: "#275A43",
  primarySoft: "#E3EFE6",
  accent: "#7FA88B",
  text: "#1F2A24",
  textMuted: "#5F6F66",
  textSubtle: "#8A9A91",
  danger: "#B4483C",
  dangerSoft: "#FBEAE8",
  warning: "#A9762A",
  warningSoft: "#FBF2E2",
  white: "#FFFFFF",
  transparent: "transparent",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const maxContentWidth = 720;

/**
 * Shadow lembut untuk elemen "mengambang" (mis. bottom navigation bar).
 * `shadow*` untuk iOS/web, `elevation` untuk Android.
 */
export const shadow = {
  floating: {
    shadowColor: "#1B3A2A",
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 14,
  },
} as const;

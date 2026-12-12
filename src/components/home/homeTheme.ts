import { StyleSheet } from "react-native";

// Dashboard Figma 2:295. Scoped to Beranda so other feature owners can adopt it independently.
export const homeColors = {
  background: "#FBF9F2",
  surface: "#FFFFFF",
  inset: "#F5F4ED",
  border: "#E9E8E1",
  text: "#112417",
  body: "#434843",
  muted: "#737872",
  green: "#4A663F",
  dark: "#263A2B",
  lime: "#CBECBB",
  pale: "#EAF2DF",
  danger: "#BA1A1A",
  dangerSoft: "#FBEAE5",
  amber: "#94670E",
  amberSoft: "#FDF3D8",
} as const;

export const homeStyles = StyleSheet.create({
  section: { gap: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  grow: { flex: 1, minWidth: 0 },
  card: {
    backgroundColor: homeColors.surface,
    borderRadius: 32,
    padding: 18,
    gap: 14,
    boxShadow: "0px 2px 3px rgba(38, 58, 43, 0.035)",
  },
  pressed: { opacity: 0.76 },
});

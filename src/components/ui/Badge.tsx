import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "./theme";
import type { IconName } from "./theme";

type BadgeTone = "primary" | "neutral" | "warning" | "danger";

export type { BadgeTone };

type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
};

const toneStyle: Record<BadgeTone, { background: string; foreground: string }> = {
  primary: { background: colors.primarySoft, foreground: colors.primary },
  neutral: { background: colors.surfaceMuted, foreground: colors.textMuted },
  warning: { background: colors.warningSoft, foreground: colors.warning },
  danger: { background: colors.dangerSoft, foreground: colors.danger },
};

export function Badge({ label, tone = "primary", icon }: BadgeProps) {
  const palette = toneStyle[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      {icon ? (
        <Ionicons name={icon} size={12} color={palette.foreground} />
      ) : null}
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});

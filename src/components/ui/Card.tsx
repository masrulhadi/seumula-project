import type { PropsWithChildren } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, radius, spacing } from "./theme";

type CardProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  tone?: "default" | "muted";
}>;

export function Card({ children, style, tone = "default" }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        tone === "muted" && styles.muted,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.transparent,
  },
});

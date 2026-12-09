import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "./theme";

type LoadingViewProps = {
  message?: string;
};

export function LoadingView({ message = "Memuat…" }: LoadingViewProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    padding: spacing.xl,
  },
  message: {
    fontSize: 14,
    color: colors.textMuted,
  },
});

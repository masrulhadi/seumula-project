import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "./Button";
import { colors, radius, spacing } from "./theme";

type ErrorViewProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export function ErrorView({
  title = "Terjadi kesalahan",
  message,
  onRetry,
  retryLabel = "Coba lagi",
}: ErrorViewProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconBadge}>
        <Ionicons name="alert-circle-outline" size={30} color={colors.danger} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <Button
          title={retryLabel}
          onPress={onRetry}
          variant="secondary"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  iconBadge: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },
  message: {
    maxWidth: 420,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    color: colors.textMuted,
  },
  action: {
    marginTop: spacing.sm,
  },
});

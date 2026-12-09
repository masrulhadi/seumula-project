import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "./Card";
import { Screen } from "./Screen";
import { colors, radius, spacing } from "./theme";
import type { IconName } from "./theme";

type FeaturePlaceholderProps = {
  icon: IconName;
  title: string;
  description: string;
  owner: string;
  points: string[];
};

/**
 * Layar sementara untuk fitur yang sedang dikerjakan anggota lain.
 * Pemilik fitur mengganti layar ini di branch masing-masing.
 */
export function FeaturePlaceholder({
  icon,
  title,
  description,
  owner,
  points,
}: FeaturePlaceholderProps) {
  return (
    <Screen>
      <View style={styles.hero}>
        <View style={styles.iconBadge}>
          <Ionicons name={icon} size={30} color={colors.primary} />
        </View>
        <Text style={styles.eyebrow}>SEUMULA</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>

      <Card>
        <Text style={styles.cardTitle}>Yang akan hadir di sini</Text>
        <View style={styles.list}>
          {points.map((point) => (
            <View key={point} style={styles.point}>
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.pointText}>{point}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Text style={styles.owner}>Fondasi Hari 1 · Pemilik fitur: {owner}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  iconBadge: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.sm,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
    color: colors.accent,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.text,
  },
  description: {
    maxWidth: 560,
    fontSize: 15,
    lineHeight: 23,
    color: colors.textMuted,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  list: {
    gap: spacing.sm,
  },
  point: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  pointText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  owner: {
    marginTop: spacing.lg,
    fontSize: 12,
    color: colors.textSubtle,
  },
});

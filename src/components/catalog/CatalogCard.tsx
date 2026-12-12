import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { CatalogArtwork } from "@/components/catalog/CatalogArtwork";
import { colors, radius, spacing } from "@/components/ui";
import { categoryMeta } from "@/lib/catalog";
import { LIGHT_LABELS } from "@/lib/labels";
import type { PlantCatalog } from "@/types/database";

type CatalogCardProps = {
  item: PlantCatalog;
  onPress: () => void;
};

function compactLight(value: string | null): string | null {
  if (!value) {
    return null;
  }

  return (LIGHT_LABELS[value] ?? value).replace("Cahaya ", "");
}

export function CatalogCard({ item, onPress }: CatalogCardProps) {
  const meta = categoryMeta(item.category);
  const light = compactLight(item.light_requirement);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka katalog ${item.common_name}`}
      accessibilityHint="Menampilkan detail perawatan tanaman"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <CatalogArtwork item={item} style={styles.photo} iconSize={48} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={[styles.categoryPill, { backgroundColor: meta.tint }]}>
            <MaterialCommunityIcons
              name={meta.icon}
              size={11}
              color={meta.accent}
            />
            <Text style={[styles.categoryText, { color: meta.ink }]}>
              {meta.label}
            </Text>
          </View>

          <View
            style={[
              styles.petPill,
              {
                backgroundColor: item.pet_safe
                  ? colors.primarySoft
                  : colors.warningSoft,
              },
            ]}
          >
            <Ionicons
              name={item.pet_safe ? "paw" : "alert-circle"}
              size={11}
              color={item.pet_safe ? colors.primary : colors.warning}
            />
            <Text
              style={[
                styles.petText,
                {
                  color: item.pet_safe ? colors.primary : colors.warning,
                },
              ]}
            >
              {item.pet_safe ? "Aman hewan" : "Perlu dijauhkan"}
            </Text>
          </View>
        </View>

        <Text style={styles.name} numberOfLines={1}>
          {item.common_name}
        </Text>
        {item.scientific_name ? (
          <Text style={styles.scientific} numberOfLines={1}>
            {item.scientific_name}
          </Text>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="water-outline" size={13} color={colors.primary} />
              <Text style={styles.infoText}>
                {item.water_frequency_days} hari
              </Text>
            </View>
            {light ? (
              <View style={styles.infoItem}>
                <Ionicons
                  name="sunny-outline"
                  size={13}
                  color={colors.primary}
                />
                <Text style={styles.infoText}>{light}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.chevron}>
            <Ionicons name="arrow-forward" size={16} color={colors.primary} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.995 }],
  },
  photo: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: radius.lg,
  },
  body: {
    gap: 3,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginBottom: 1,
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.2,
    textTransform: "uppercase",
  },
  petPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  petText: {
    fontSize: 10,
    fontWeight: "700",
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: colors.text,
  },
  scientific: {
    fontSize: 12,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginTop: 6,
  },
  infoRow: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  infoText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
  },
  chevron: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
});

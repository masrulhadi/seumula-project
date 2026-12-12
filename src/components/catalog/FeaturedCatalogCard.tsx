import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { CatalogArtwork } from "@/components/catalog/CatalogArtwork";
import { colors, radius, spacing } from "@/components/ui";
import { categoryMeta } from "@/lib/catalog";
import { HUMIDITY_LABELS, LIGHT_LABELS } from "@/lib/labels";
import type { PlantCatalog } from "@/types/database";

type FeaturedCatalogCardProps = {
  item: PlantCatalog;
  onPress: () => void;
};

/** Kartu sorotan: memberi satu spesies pilihan yang tampil lebih besar. */
export function FeaturedCatalogCard({
  item,
  onPress,
}: FeaturedCatalogCardProps) {
  const meta = categoryMeta(item.category);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Lihat panduan ${item.common_name}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor: meta.accent },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.artWrap}>
        <CatalogArtwork item={item} style={styles.art} iconSize={72} />

        <View
          style={[
            styles.categoryPill,
            { backgroundColor: colors.surface, borderColor: meta.accent },
          ]}
        >
          <MaterialCommunityIcons
            name={meta.icon}
            size={12}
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
                ? colors.surface
                : colors.warningSoft,
            },
          ]}
        >
          <Ionicons
            name={item.pet_safe ? "paw" : "alert-circle"}
            size={12}
            color={item.pet_safe ? colors.primary : colors.warning}
          />
          <Text
            style={[
              styles.petText,
              { color: item.pet_safe ? colors.primary : colors.warning },
            ]}
          >
            {item.pet_safe ? "Aman hewan" : "Perlu dijauhkan"}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.eyebrow}>SOROTAN ENSIKLOPEDIA</Text>
        <Text style={styles.name}>{item.common_name}</Text>
        {item.scientific_name ? (
          <Text style={styles.scientific}>{item.scientific_name}</Text>
        ) : null}
        {item.description ? (
          <Text style={styles.description} numberOfLines={3}>
            {item.description}
          </Text>
        ) : null}

        <View style={styles.facts}>
          <View style={styles.fact}>
            <Ionicons name="water-outline" size={14} color={colors.primary} />
            <Text style={styles.factText}>
              Siram {item.water_frequency_days} hari sekali
            </Text>
          </View>
          {item.light_requirement ? (
            <View style={styles.fact}>
              <Ionicons name="sunny-outline" size={14} color={colors.primary} />
              <Text style={styles.factText}>
                {LIGHT_LABELS[item.light_requirement] ??
                  item.light_requirement}
              </Text>
            </View>
          ) : null}
          {item.humidity_level ? (
            <View style={styles.fact}>
              <Ionicons
                name="thermometer-outline"
                size={14}
                color={colors.primary}
              />
              <Text style={styles.factText}>
                {HUMIDITY_LABELS[item.humidity_level] ??
                  item.humidity_level}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.cta}>
          <Text style={[styles.ctaText, { color: meta.ink }]}>
            Lihat panduan lengkap
          </Text>
          <Ionicons name="arrow-forward" size={16} color={meta.ink} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderRadius: radius.xl,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  artWrap: {
    position: "relative",
  },
  art: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 0,
  },
  categoryPill: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  petPill: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  petText: {
    fontSize: 10,
    fontWeight: "700",
  },
  body: {
    gap: 5,
    padding: spacing.lg,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.6,
    color: colors.accent,
  },
  name: {
    fontSize: 23,
    lineHeight: 28,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: colors.text,
  },
  scientific: {
    fontSize: 13,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  description: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  facts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  fact: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  factText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  ctaText: {
    fontSize: 13,
    fontWeight: "800",
  },
});

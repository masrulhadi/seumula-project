import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { colors, radius, spacing, type IconName } from "@/components/ui";
import type { PlantCatalog } from "@/types/database";

import { CatalogArtwork } from "./CatalogArtwork";

type CatalogCardProps = {
  item: PlantCatalog;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

const LIGHT_SHORT: Record<string, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  terang: "Terang",
};

const LIGHT_ICONS: Record<string, IconName> = {
  rendah: "moon-outline",
  sedang: "partly-sunny-outline",
  terang: "sunny-outline",
};

export function CatalogCard({ item, onPress, style }: CatalogCardProps) {
  const lightLabel = item.light_requirement
    ? LIGHT_SHORT[item.light_requirement] ?? item.light_requirement
    : null;
  const lightIcon = item.light_requirement
    ? LIGHT_ICONS[item.light_requirement] ?? "sunny-outline"
    : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka katalog ${item.common_name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}
    >
      <View style={styles.artWrap}>
        <CatalogArtwork
          item={item}
          style={styles.art}
          iconSize={34}
          showLightBadge={false}
        />
        <View
          style={[
            styles.petBadge,
            item.pet_safe ? styles.petSafe : styles.petWarning,
          ]}
        >
          <Ionicons
            name={item.pet_safe ? "paw" : "warning"}
            size={11}
            color={item.pet_safe ? colors.primary : colors.warning}
          />
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {item.common_name}
        </Text>
        {item.scientific_name ? (
          <Text style={styles.scientific} numberOfLines={1}>
            {item.scientific_name}
          </Text>
        ) : null}

        <View style={styles.meta}>
          {lightLabel && lightIcon ? (
            <View style={styles.metaItem}>
              <Ionicons name={lightIcon} size={12} color={colors.textMuted} />
              <Text style={styles.metaText}>{lightLabel}</Text>
            </View>
          ) : null}
          <View style={styles.metaItem}>
            <Ionicons
              name="water-outline"
              size={12}
              color={colors.textMuted}
            />
            <Text style={styles.metaText}>
              {item.water_frequency_days} hari
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: "47%",
    overflow: "hidden",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.78,
  },
  artWrap: {
    padding: spacing.sm,
    paddingBottom: 0,
  },
  art: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
  },
  petBadge: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  petSafe: {
    backgroundColor: colors.surface,
    borderColor: colors.primarySoft,
  },
  petWarning: {
    backgroundColor: colors.warningSoft,
    borderColor: "rgba(169, 118, 42, 0.25)",
  },
  body: {
    gap: 2,
    padding: spacing.md,
  },
  name: {
    fontSize: 15,
    lineHeight: 19,
    fontWeight: "700",
    color: colors.text,
  },
  scientific: {
    fontSize: 12,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  meta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
  },
});

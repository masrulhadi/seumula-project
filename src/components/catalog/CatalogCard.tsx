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

type CatalogCardVariant = "grid" | "row";

type CatalogCardProps = {
  item: PlantCatalog;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  /**
   * `grid` = kartu potret ringkas (rel & tanaman serupa).
   * `row`  = kartu lebar dengan lebih banyak informasi (daftar utama).
   */
  variant?: CatalogCardVariant;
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

type MetaProps = {
  icon: IconName;
  text: string;
  tone?: "muted" | "safe" | "warning";
};

function Meta({ icon, text, tone = "muted" }: MetaProps) {
  const color =
    tone === "safe"
      ? colors.primary
      : tone === "warning"
        ? colors.warning
        : colors.textMuted;

  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={[styles.metaText, { color }]}>{text}</Text>
    </View>
  );
}

export function CatalogCard({
  item,
  onPress,
  style,
  variant = "grid",
}: CatalogCardProps) {
  const lightLabel = item.light_requirement
    ? LIGHT_SHORT[item.light_requirement] ?? item.light_requirement
    : null;
  const lightIcon = item.light_requirement
    ? LIGHT_ICONS[item.light_requirement] ?? "sunny-outline"
    : null;
  const family = item.family?.trim();

  if (variant === "row") {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Buka katalog ${item.common_name}`}
        onPress={onPress}
        style={({ pressed }) => [
          styles.rowCard,
          pressed && styles.pressed,
          style,
        ]}
      >
        <CatalogArtwork
          item={item}
          style={styles.rowArt}
          iconSize={44}
          showLightBadge={false}
        />

        <View style={styles.rowBody}>
          <Text style={styles.rowName} numberOfLines={1}>
            {item.common_name}
          </Text>
          {item.scientific_name ? (
            <Text style={styles.rowScientific} numberOfLines={1}>
              {item.scientific_name}
            </Text>
          ) : null}
          {family ? (
            <Text style={styles.rowFamily} numberOfLines={1}>
              {family}
            </Text>
          ) : null}

          <View style={styles.rowMeta}>
            {lightLabel && lightIcon ? (
              <Meta icon={lightIcon} text={lightLabel} />
            ) : null}
            <Meta
              icon="water-outline"
              text={`${item.water_frequency_days} hari`}
            />
            <Meta
              icon={item.pet_safe ? "paw-outline" : "warning-outline"}
              text={item.pet_safe ? "Aman hewan" : "Hati-hati hewan"}
              tone={item.pet_safe ? "safe" : "warning"}
            />
          </View>
        </View>

        <View style={styles.rowChevron}>
          <Ionicons
            name="chevron-forward"
            size={16}
            color={colors.textSubtle}
          />
        </View>
      </Pressable>
    );
  }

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
            <Meta icon={lightIcon} text={lightLabel} />
          ) : null}
          <Meta icon="water-outline" text={`${item.water_frequency_days} hari`} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // ---------- Varian grid (potret) ----------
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

  // ---------- Varian baris (daftar utama) ----------
  rowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowArt: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    fontSize: 17,
    lineHeight: 21,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: colors.text,
  },
  rowScientific: {
    fontSize: 12,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  rowFamily: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: colors.textSubtle,
  },
  rowMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  rowChevron: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
});

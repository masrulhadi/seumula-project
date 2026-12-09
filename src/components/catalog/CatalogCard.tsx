import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Badge, colors, radius, spacing } from "@/components/ui";
import { LIGHT_LABELS } from "@/lib/labels";
import type { PlantCatalog } from "@/types/database";

type CatalogCardProps = {
  item: PlantCatalog;
  onPress: () => void;
};

export function CatalogCard({ item, onPress }: CatalogCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka katalog ${item.common_name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {item.image_url ? (
        <Image
          source={{ uri: item.image_url }}
          style={styles.photo}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={[styles.photo, styles.photoFallback]}>
          <Ionicons name="leaf-outline" size={28} color={colors.primary} />
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {item.common_name}
        </Text>
        {item.scientific_name ? (
          <Text style={styles.scientific} numberOfLines={1}>
            {item.scientific_name}
          </Text>
        ) : null}

        <View style={styles.badges}>
          {item.light_requirement ? (
            <Badge
              label={LIGHT_LABELS[item.light_requirement] ?? item.light_requirement}
              tone="neutral"
              icon="sunny-outline"
            />
          ) : null}
          <Badge
            label={item.pet_safe ? "Aman hewan" : "Hati-hati hewan"}
            tone={item.pet_safe ? "primary" : "warning"}
            icon={item.pet_safe ? "paw-outline" : "warning-outline"}
          />
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.75,
  },
  photo: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  photoFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  scientific: {
    fontSize: 13,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: 2,
  },
});

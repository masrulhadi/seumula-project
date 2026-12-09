import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Badge, colors, radius, spacing } from "@/components/ui";
import type { UserPlant } from "@/types/database";

type PlantCardProps = {
  plant: UserPlant;
  onPress: () => void;
};

const LOCATION_LABEL: Record<string, string> = {
  terang: "Terang",
  teduh: "Teduh",
};

export function PlantCard({ plant, onPress }: PlantCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka tanaman ${plant.nickname}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {plant.photo_url ? (
        <Image
          source={{ uri: plant.photo_url }}
          style={styles.photo}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={[styles.photo, styles.photoFallback]}>
          <Ionicons name="leaf-outline" size={30} color={colors.primary} />
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.nickname} numberOfLines={1}>
          {plant.nickname}
        </Text>
        {plant.species_name ? (
          <Text style={styles.species} numberOfLines={1}>
            {plant.species_name}
          </Text>
        ) : null}
        {plant.location_type ? (
          <Badge
            label={LOCATION_LABEL[plant.location_type] ?? plant.location_type}
            tone="neutral"
            icon={plant.location_type === "terang" ? "sunny-outline" : "moon-outline"}
          />
        ) : null}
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
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  photoFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    gap: 3,
  },
  nickname: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  species: {
    fontSize: 13,
    fontStyle: "italic",
    color: colors.textMuted,
  },
});

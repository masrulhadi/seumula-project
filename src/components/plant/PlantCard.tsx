import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Badge, colors, radius, spacing } from "@/components/ui";
import { catalogImage } from "@/lib/catalogImages";
import type { UserPlant } from "@/types/database";

type PlantCardProps = {
  plant: UserPlant;
  onPress: () => void;
};

const LOCATION_LABEL: Record<string, string> = {
  terang: "Terang",
  teduh: "Teduh",
};

const ADDED_FORMAT = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

/**
 * Satu baris tanaman di daftar kebun: foto, nama panggilan, spesies, dan
 * lokasi perawatan. Dipakai juga oleh profil publik (lihat `CONTRACTS.md`).
 */
export function PlantCard({ plant, onPress }: PlantCardProps) {
  const isBright = plant.location_type === "terang";
  const addedLabel = ADDED_FORMAT.format(new Date(plant.created_at));
  // Sama seperti PlantTile: foto pengguna dulu, lalu foto spesies bawaan.
  const photoSource = plant.photo_url
    ? { uri: plant.photo_url }
    : catalogImage({
        common_name: plant.nickname,
        scientific_name: plant.species_name,
      });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka tanaman ${plant.nickname}`}
      accessibilityHint="Membuka detail dan jadwal perawatan tanaman"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.thumb}>
        {photoSource ? (
          <Image
            source={photoSource}
            style={styles.photo}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View style={[styles.photo, styles.photoFallback]}>
            <Ionicons name="leaf-outline" size={28} color={colors.primary} />
          </View>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.nickname} numberOfLines={1}>
          {plant.nickname}
        </Text>
        {plant.species_name ? (
          <Text style={styles.species} numberOfLines={1}>
            {plant.species_name}
          </Text>
        ) : null}

        <View style={styles.meta}>
          {plant.location_type ? (
            <Badge
              label={LOCATION_LABEL[plant.location_type] ?? plant.location_type}
              tone={isBright ? "warning" : "neutral"}
              icon={isBright ? "sunny-outline" : "moon-outline"}
            />
          ) : null}
          <Text style={styles.added} numberOfLines={1}>
            Ditambah {addedLabel}
          </Text>
        </View>
      </View>

      <View style={styles.chevron}>
        <Ionicons name="chevron-forward" size={16} color={colors.primary} />
      </View>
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
    opacity: 0.86,
    transform: [{ scale: 0.995 }],
  },
  thumb: {
    borderRadius: radius.md + 4,
    backgroundColor: colors.surfaceMuted,
  },
  photo: {
    width: 72,
    height: 72,
    borderRadius: radius.md + 4,
  },
  photoFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    gap: 4,
  },
  nickname: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.3,
    color: colors.text,
  },
  species: {
    fontSize: 12.5,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: 2,
  },
  added: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: "600",
    color: colors.textSubtle,
  },
  chevron: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
});

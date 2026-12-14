import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "@/components/ui";
import { catalogImage } from "@/lib/catalogImages";
import type { UserPlant } from "@/types/database";

type PlantTileProps = {
  plant: UserPlant;
  width: number;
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

function initialOf(plant: UserPlant) {
  const source = plant.species_name ?? plant.nickname;
  return source.trim().charAt(0).toUpperCase();
}

/**
 * Kartu tanaman bergaya galeri untuk layar Kebun. Foto (atau monogram bila
 * belum ada foto) mengisi bagian atas, detail menyusul di bawahnya.
 */
export function PlantTile({ plant, width, onPress }: PlantTileProps) {
  const isBright = plant.location_type === "terang";
  const addedLabel = ADDED_FORMAT.format(new Date(plant.created_at));
  // Foto pengguna diutamakan; bila belum ada, pakai foto spesies yang sudah
  // dibundel bersama katalog supaya kartu selalu punya gambar nyata.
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
      style={({ pressed }) => [
        styles.tile,
        { width },
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[
          styles.media,
          isBright ? styles.mediaBright : styles.mediaShady,
        ]}
      >
        {photoSource ? (
          <Image
            source={photoSource}
            style={styles.photo}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <>
            <Ionicons
              name="leaf"
              size={92}
              color={colors.primary}
              style={styles.mediaLeaf}
            />
            <Text style={styles.monogram}>{initialOf(plant)}</Text>
          </>
        )}

        {plant.location_type ? (
          <View style={styles.locationChip}>
            <Ionicons
              name={isBright ? "sunny" : "moon"}
              size={11}
              color={isBright ? colors.warning : colors.primary}
            />
            <Text style={styles.locationLabel}>
              {LOCATION_LABEL[plant.location_type] ?? plant.location_type}
            </Text>
          </View>
        ) : null}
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
        <View style={styles.footer}>
          <Text style={styles.added} numberOfLines={1}>
            Ditambah {addedLabel}
          </Text>
          <View style={styles.chevron}>
            <Ionicons
              name="arrow-forward"
              size={12}
              color={colors.primary}
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    overflow: "hidden",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  media: {
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  mediaBright: {
    backgroundColor: colors.warningSoft,
  },
  mediaShady: {
    backgroundColor: colors.surfaceMuted,
  },
  mediaLeaf: {
    position: "absolute",
    right: -22,
    bottom: -20,
    opacity: 0.12,
  },
  monogram: {
    fontSize: 46,
    fontWeight: "800",
    letterSpacing: -1,
    color: colors.primary,
    opacity: 0.45,
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  locationChip: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  locationLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.2,
    color: colors.text,
  },
  body: {
    gap: 2,
    padding: spacing.md,
  },
  nickname: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: colors.text,
  },
  species: {
    fontSize: 11,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  added: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: "600",
    color: colors.textSubtle,
  },
  chevron: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
});

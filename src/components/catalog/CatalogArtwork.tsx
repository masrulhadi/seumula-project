import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import {
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { radius } from "@/components/ui";
import { artworkIcon, artworkVariant, categoryMeta } from "@/lib/catalog";
import { catalogImage } from "@/lib/catalogImages";
import type { PlantCatalog } from "@/types/database";

type CatalogArtworkProps = {
  item: PlantCatalog;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
};

/**
 * Visual katalog: memakai foto bila tersedia, atau ilustrasi lembut berwarna
 * sesuai kategori agar kartu tanpa foto tetap terlihat rapi dan berbeda.
 */
export function CatalogArtwork({
  item,
  style,
  iconSize = 48,
}: CatalogArtworkProps) {
  const meta = categoryMeta(item.category);
  const [photoFailed, setPhotoFailed] = useState(false);
  const localPhoto = catalogImage(item.common_name);
  const photoSource = localPhoto ?? (item.image_url ? { uri: item.image_url } : null);

  if (photoSource && !photoFailed) {
    return (
      <Image
        source={photoSource}
        style={[styles.base, style as StyleProp<ImageStyle>]}
        contentFit="cover"
        transition={200}
        onError={() => setPhotoFailed(true)}
        accessibilityLabel={`Foto ${item.common_name}`}
      />
    );
  }

  const variant = artworkVariant(item.common_name);

  return (
    <View
      style={[styles.base, { backgroundColor: meta.tint }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View
        style={[
          styles.blob,
          styles.blobLarge,
          { backgroundColor: meta.accent, opacity: 0.1 },
          variant === 1 && styles.blobLargeVariant,
          variant === 2 && styles.blobLargeVariantTwo,
        ]}
      />
      <View
        style={[
          styles.blob,
          styles.blobSmall,
          { backgroundColor: meta.accent, opacity: 0.08 },
          variant === 1 && styles.blobSmallVariant,
          variant === 2 && styles.blobSmallVariantTwo,
        ]}
      />
      <View style={[styles.ring, { borderColor: meta.accent }]} />
      <MaterialCommunityIcons
        name={artworkIcon(item.common_name, item.category)}
        size={iconSize}
        color={meta.accent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: radius.lg,
    backgroundColor: "#E8F2EA",
  },
  blob: {
    position: "absolute",
    borderRadius: radius.pill,
  },
  blobLarge: {
    width: "74%",
    aspectRatio: 1,
    top: "-26%",
    right: "-18%",
  },
  blobLargeVariant: {
    top: "-18%",
    right: "auto",
    left: "-22%",
  },
  blobLargeVariantTwo: {
    top: "auto",
    right: "-24%",
    bottom: "-32%",
  },
  blobSmall: {
    width: "46%",
    aspectRatio: 1,
    bottom: "-20%",
    left: "-14%",
  },
  blobSmallVariant: {
    bottom: "auto",
    left: "auto",
    top: "-18%",
    right: "8%",
  },
  blobSmallVariantTwo: {
    bottom: "auto",
    left: "-18%",
    top: "6%",
  },
  ring: {
    position: "absolute",
    width: "56%",
    aspectRatio: 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    opacity: 0.16,
  },
});

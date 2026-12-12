import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, radius, type IconName } from "@/components/ui";
import { catalogImage } from "@/lib/catalogImages";
import type { PlantCatalog } from "@/types/database";

type CatalogArtworkProps = {
  item: Pick<
    PlantCatalog,
    "common_name" | "scientific_name" | "image_url" | "light_requirement"
  >;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
  showLightBadge?: boolean;
};

type Palette = {
  background: string;
  accent: string;
  foreground: string;
  icon: IconName;
};

const PALETTES: Palette[] = [
  {
    background: "#E3EFE6",
    accent: "#C9E2D1",
    foreground: "#2F6B4F",
    icon: "leaf",
  },
  {
    background: "#FBF2E2",
    accent: "#F0DCB8",
    foreground: "#A9762A",
    icon: "flower",
  },
  {
    background: "#E9F0F7",
    accent: "#D2E0F0",
    foreground: "#3D6288",
    icon: "leaf",
  },
  {
    background: "#F4ECE4",
    accent: "#E6D5C5",
    foreground: "#8A5A3B",
    icon: "rose",
  },
  {
    background: "#EFEAF7",
    accent: "#DCD2EF",
    foreground: "#6A4E9B",
    icon: "flower",
  },
  {
    background: "#E7F3F1",
    accent: "#CDE6E1",
    foreground: "#2E6F68",
    icon: "leaf",
  },
];

function hashName(value: string): number {
  let result = 0;

  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) >>> 0;
  }

  return result;
}

function lightIcon(light: string | null): IconName | null {
  if (light === "rendah") {
    return "moon";
  }

  if (light === "terang") {
    return "sunny";
  }

  if (light === "sedang") {
    return "partly-sunny";
  }

  return null;
}

/**
 * Ilustrasi katalog: memakai foto lokal bila tersedia, lalu `image_url`, atau
 * komposisi dedaunan lembut dengan palet yang konsisten. Tetap rapi walau
 * `image_url` belum diisi.
 */
export function CatalogArtwork({
  item,
  style,
  iconSize = 32,
  showLightBadge = true,
}: CatalogArtworkProps) {
  const [remoteFailed, setRemoteFailed] = useState(false);
  const palette = PALETTES[hashName(item.common_name) % PALETTES.length];
  const icon = lightIcon(item.light_requirement);
  const localImage = catalogImage(item);
  const remoteImage =
    !localImage && item.image_url && !remoteFailed ? item.image_url : null;
  const source = localImage ?? (remoteImage ? { uri: remoteImage } : null);

  return (
    <View
      pointerEvents="none"
      accessible={false}
      style={[
        styles.container,
        { backgroundColor: source ? colors.surface : palette.background },
        style,
      ]}
    >
      {source ? (
        <Image
          source={source}
          style={styles.image}
          contentFit="contain"
          transition={200}
          onError={localImage ? undefined : () => setRemoteFailed(true)}
        />
      ) : (
        <>
          <View
            style={[
              styles.blob,
              {
                width: iconSize * 3.1,
                height: iconSize * 3.1,
                top: -iconSize * 1.2,
                right: -iconSize * 0.9,
                backgroundColor: palette.accent,
              },
            ]}
          />
          <View
            style={[
              styles.blob,
              {
                width: iconSize * 1.7,
                height: iconSize * 1.7,
                bottom: -iconSize * 0.7,
                left: -iconSize * 0.35,
                backgroundColor: palette.accent,
                opacity: 0.75,
              },
            ]}
          />
          <View
            style={[
              styles.ring,
              {
                width: iconSize * 1.9,
                height: iconSize * 1.9,
                borderColor: palette.foreground,
              },
            ]}
          />
          <Ionicons name={palette.icon} size={iconSize} color={palette.foreground} />
        </>
      )}

      {showLightBadge && icon ? (
        <View
          style={[
            styles.lightBadge,
            { backgroundColor: palette.foreground },
          ]}
        >
          <Ionicons
            name={icon}
            size={Math.max(9, iconSize * 0.27)}
            color={colors.white}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: radius.lg,
  },
  image: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  blob: {
    position: "absolute",
    borderRadius: radius.pill,
  },
  ring: {
    position: "absolute",
    borderRadius: radius.pill,
    borderWidth: 1,
    opacity: 0.18,
  },
  lightBadge: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
});

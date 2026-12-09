import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "./theme";

type PhotoPickerProps = {
  value: string | null;
  onChange: (uri: string | null) => void;
  label?: string;
  hint?: string;
  aspect?: [number, number];
};

export function PhotoPicker({
  value,
  onChange,
  label = "Foto",
  hint = "JPG atau PNG. Foto akan diunggah saat kamu menyimpan.",
  aspect = [1, 1],
}: PhotoPickerProps) {
  const [error, setError] = useState<string | null>(null);

  async function pickPhoto() {
    setError(null);

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError("Izin akses galeri diperlukan untuk memilih foto.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect,
        quality: 0.7,
      });

      if (!result.canceled) {
        const asset = result.assets[0];
        if (asset?.uri) {
          onChange(asset.uri);
        }
      }
    } catch {
      setError("Gagal membuka galeri. Coba lagi.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      {value ? (
        <View style={styles.previewWrap}>
          <Image
            source={{ uri: value }}
            style={styles.preview}
            contentFit="cover"
            transition={150}
          />
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => void pickPhoto()}
              style={({ pressed }) => [
                styles.action,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="image-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.actionLabel}>Ganti foto</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => onChange(null)}
              style={({ pressed }) => [
                styles.action,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color={colors.danger}
              />
              <Text style={[styles.actionLabel, styles.removeLabel]}>
                Hapus
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => void pickPhoto()}
          style={({ pressed }) => [
            styles.empty,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="camera-outline"
            size={28}
            color={colors.primary}
          />
          <Text style={styles.emptyTitle}>Pilih foto</Text>
          <Text style={styles.emptyHint}>Ketuk untuk membuka galeri</Text>
        </Pressable>
      )}

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <Text style={styles.hint}>{hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.xxl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },
  emptyHint: {
    fontSize: 12,
    color: colors.textMuted,
  },
  previewWrap: {
    gap: spacing.sm,
  },
  preview: {
    width: "100%",
    height: 220,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  removeLabel: {
    color: colors.danger,
  },
  pressed: {
    opacity: 0.7,
  },
  hint: {
    fontSize: 12,
    color: colors.textMuted,
  },
  error: {
    fontSize: 12,
    color: colors.danger,
  },
});

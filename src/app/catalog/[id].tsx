import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  Badge,
  Button,
  Card,
  ErrorView,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import type { IconName } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { HUMIDITY_LABELS, LIGHT_LABELS } from "@/lib/labels";
import { getCatalogItem } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

type CareStat = {
  icon: IconName;
  label: string;
  value: string;
};

export default function CatalogDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const catalogId = typeof params.id === "string" ? params.id : undefined;

  const [item, setItem] = useState<PlantCatalog | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(catalogId));
  const [error, setError] = useState<string | null>(
    catalogId ? null : "Tanaman katalog tidak ditemukan.",
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!catalogId) {
      return;
    }

    let active = true;

    getCatalogItem(catalogId)
      .then((data) => {
        if (active) {
          setItem(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat detail katalog."));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [catalogId, reloadKey]);

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const stats: CareStat[] = item
    ? [
        {
          icon: "water-outline",
          label: "Siram",
          value: `Setiap ${item.water_frequency_days} hari`,
        },
        {
          icon: "nutrition-outline",
          label: "Pupuk",
          value: `Setiap ${item.fertilizer_frequency_days} hari`,
        },
        {
          icon: "sunny-outline",
          label: "Cahaya",
          value: item.light_requirement
            ? LIGHT_LABELS[item.light_requirement] ?? item.light_requirement
            : "—",
        },
        {
          icon: "thermometer-outline",
          label: "Kelembapan",
          value: item.humidity_level
            ? HUMIDITY_LABELS[item.humidity_level] ?? item.humidity_level
            : "—",
        },
      ]
    : [];

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title={item?.common_name ?? "Detail Katalog"}
        subtitle={item?.scientific_name ?? undefined}
        backTo="/encyclopedia"
      />

      {isLoading ? (
        <LoadingView message="Memuat detail katalog…" />
      ) : error && !item ? (
        <ErrorView
          message={error}
          onRetry={
            catalogId ? retry : () => router.replace("/encyclopedia")
          }
        />
      ) : item ? (
        <View style={styles.content}>
          {item.image_url ? (
            <Image
              source={{ uri: item.image_url }}
              style={styles.photo}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.photo, styles.photoFallback]}>
              <Ionicons name="leaf-outline" size={48} color={colors.primary} />
              <Text style={styles.photoFallbackText}>
                Foto katalog belum tersedia
              </Text>
            </View>
          )}

          <View style={styles.titleRow}>
            <View style={styles.titleWrap}>
              <Text style={styles.name}>{item.common_name}</Text>
              {item.scientific_name ? (
                <Text style={styles.scientific}>{item.scientific_name}</Text>
              ) : null}
            </View>
            <Badge
              label={item.pet_safe ? "Aman hewan" : "Hati-hati hewan"}
              tone={item.pet_safe ? "primary" : "warning"}
              icon={item.pet_safe ? "paw-outline" : "warning-outline"}
            />
          </View>

          <View style={styles.statGrid}>
            {stats.map((stat) => (
              <Card key={stat.label} tone="muted" style={styles.statCard}>
                <Ionicons name={stat.icon} size={20} color={colors.primary} />
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
              </Card>
            ))}
          </View>

          {item.care_guide ? (
            <Card>
              <Text style={styles.cardTitle}>Panduan perawatan</Text>
              <Text style={styles.guide}>{item.care_guide}</Text>
            </Card>
          ) : null}

          <Card tone="muted">
            <View style={styles.noteRow}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={colors.textMuted}
              />
              <Text style={styles.noteText}>
                Status hewan peliharaan mengikuti daftar ASPCA. Tetap awasi
                hewan dan konsultasikan ke dokter hewan bila ragu.
              </Text>
            </View>
          </Card>

          <Button
            title="Tambahkan ke kebun"
            onPress={() => router.push(`/plant/new?catalog_id=${item.id}`)}
            fullWidth
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  photo: {
    width: "100%",
    height: 220,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceMuted,
  },
  photoFallback: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
  },
  photoFallbackText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: colors.text,
  },
  scientific: {
    fontSize: 15,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: "45%",
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  guide: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
});

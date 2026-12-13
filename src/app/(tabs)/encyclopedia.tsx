import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { CatalogCard } from "@/components/catalog/CatalogCard";
import { CatalogSearch } from "@/components/catalog/CatalogSearch";
import {
  ChipSelect,
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  radius,
  spacing,
  type ChipOption,
  type IconName,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { listCatalog } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

type FilterValue =
  | "semua"
  | "aman"
  | "hemat"
  | "rendah"
  | "sedang"
  | "terang";

const FILTERS: ChipOption<FilterValue>[] = [
  { value: "semua", label: "Semua", icon: "apps-outline" },
  { value: "aman", label: "Aman hewan", icon: "paw-outline" },
  { value: "hemat", label: "Hemat air", icon: "water-outline" },
  { value: "rendah", label: "Cahaya rendah", icon: "moon-outline" },
  { value: "sedang", label: "Cahaya sedang", icon: "partly-sunny-outline" },
  { value: "terang", label: "Cahaya terang", icon: "sunny-outline" },
];

type HeroStatProps = {
  icon: IconName;
  value: string;
  label: string;
  divided?: boolean;
};

function HeroStat({ icon, value, label, divided = false }: HeroStatProps) {
  return (
    <View style={[styles.heroStat, divided && styles.heroStatDivided]}>
      <Text style={styles.heroStatValue}>{value}</Text>
      <View style={styles.heroStatLabelRow}>
        <Ionicons name={icon} size={12} color="#BFD8C6" />
        <Text style={styles.heroStatLabel}>{label}</Text>
      </View>
    </View>
  );
}

export default function EncyclopediaScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const [items, setItems] = useState<PlantCatalog[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>("semua");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    listCatalog()
      .then((data) => {
        if (active) {
          setItems(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat katalog."));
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
  }, []);

  useFocusEffect(loadCatalog);

  const petSafeCount = useMemo(
    () => items.filter((item) => item.pet_safe).length,
    [items],
  );
  const easyCount = useMemo(
    () => items.filter((item) => item.water_frequency_days >= 10).length,
    [items],
  );
  const petSafePicks = useMemo(
    () => items.filter((item) => item.pet_safe).slice(0, 6),
    [items],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    return items.filter((item) => {
      if (filter === "aman" && !item.pet_safe) {
        return false;
      }

      if (filter === "hemat" && item.water_frequency_days < 10) {
        return false;
      }

      if (
        (filter === "rendah" ||
          filter === "sedang" ||
          filter === "terang") &&
        item.light_requirement !== filter
      ) {
        return false;
      }

      if (!term) {
        return true;
      }

      return [
        item.common_name,
        item.scientific_name,
        item.family,
        item.origin,
      ].some((value) => value?.toLowerCase().includes(term));
    });
  }, [items, query, filter]);

  const isFiltering = query.trim().length > 0 || filter !== "semua";
  const statsReady = !isLoading && !error;

  function resetFilters() {
    setQuery("");
    setFilter("semua");
  }

  return (
    <Screen bottomInset={tabBarSpace}>
      <View style={styles.hero}>
        <View style={styles.heroBlobLarge} />
        <View style={styles.heroBlobSmall} />

        <View style={styles.heroTop}>
          <View style={styles.heroTitleWrap}>
            <Text style={styles.eyebrow}>ENSIKLOPEDIA</Text>
            <Text style={styles.title}>Ensiklopedia</Text>
          </View>
          <View style={styles.heroIcon}>
            <Ionicons name="book-outline" size={22} color={colors.white} />
          </View>
        </View>

        <Text style={styles.subtitle}>
          Kenali tanaman hias populer, kebutuhan cahayanya, dan cara merawatnya
          dengan benar.
        </Text>

        <View style={styles.heroStats}>
          <HeroStat
            icon="leaf-outline"
            value={statsReady ? `${items.length}` : "—"}
            label="spesies"
          />
          <HeroStat
            icon="paw-outline"
            value={statsReady ? `${petSafeCount}` : "—"}
            label="aman hewan"
            divided
          />
          <HeroStat
            icon="water-outline"
            value={statsReady ? `${easyCount}` : "—"}
            label="hemat air"
            divided
          />
        </View>
      </View>

      <View style={styles.controls}>
        <CatalogSearch value={query} onChangeText={setQuery} />

        <ChipSelect
          label="Filter tanaman"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
      </View>

      {!isLoading && !error && !isFiltering && petSafePicks.length > 0 ? (
        <View style={styles.rail}>
          <View style={styles.railHeader}>
            <View style={styles.railTitleWrap}>
              <View style={styles.railTitleRow}>
                <Ionicons name="paw-outline" size={15} color={colors.primary} />
                <Text style={styles.railTitle}>Ramah hewan peliharaan</Text>
              </View>
              <Text style={styles.railSubtitle}>
                Non-toksin untuk kucing & anjing menurut ASPCA
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tampilkan semua tanaman yang aman untuk hewan"
              hitSlop={8}
              onPress={() => setFilter("aman")}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.railAction}>Lihat semua</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.railContent}
          >
            {petSafePicks.map((item) => (
              <View key={item.id} style={styles.railItem}>
                <CatalogCard
                  item={item}
                  onPress={() => router.push(`/catalog/${item.id}`)}
                  style={styles.railCard}
                />
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {!isLoading && !error ? (
        <View style={styles.resultRow}>
          <Text style={styles.resultText}>
            {isFiltering
              ? `${filtered.length} dari ${items.length} tanaman`
              : `${items.length} tanaman`}
          </Text>
          {isFiltering ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Reset pencarian dan filter"
              hitSlop={8}
              onPress={resetFilters}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {isLoading ? (
        <LoadingView message="Memuat katalog…" />
      ) : error ? (
        <ErrorView message={error} onRetry={loadCatalog} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title={
            isFiltering ? "Tanaman tidak ditemukan" : "Katalog belum tersedia"
          }
          description={
            isFiltering
              ? "Coba kata kunci lain, longgarkan filter, atau cari dengan nama ilmiahnya."
              : "Data katalog belum diisi. Hubungi admin untuk memuat seed katalog."
          }
          actionLabel={isFiltering ? "Hapus pencarian" : undefined}
          onAction={isFiltering ? resetFilters : undefined}
        />
      ) : (
        <>
          <View style={styles.list}>
            {filtered.map((item) => (
              <CatalogCard
                key={item.id}
                item={item}
                variant="row"
                onPress={() => router.push(`/catalog/${item.id}`)}
              />
            ))}
          </View>

          <View style={styles.noteCard}>
            <View style={styles.noteIcon}>
              <Ionicons
                name="book-outline"
                size={16}
                color={colors.primary}
              />
            </View>
            <Text style={styles.noteText}>
              Ensiklopedia ini berisi referensi perawatan umum, bukan diagnosis.
              Status keamanan hewan mengikuti daftar ASPCA. Data dikelola
              admin, jadi selalu periksa kondisi tanamanmu sendiri.
            </Text>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    overflow: "hidden",
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  heroBlobLarge: {
    position: "absolute",
    top: -90,
    right: -60,
    width: 210,
    height: 210,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  heroBlobSmall: {
    position: "absolute",
    bottom: -70,
    left: -30,
    width: 140,
    height: 140,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  heroTitleWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#BFD8C6",
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.white,
  },
  heroIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    color: "rgba(255, 255, 255, 0.82)",
  },
  heroStats: {
    flexDirection: "row",
    marginTop: spacing.xl,
  },
  heroStat: {
    flex: 1,
    gap: 2,
  },
  heroStatDivided: {
    paddingLeft: spacing.lg,
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255, 255, 255, 0.18)",
  },
  heroStatValue: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.white,
  },
  heroStatLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heroStatLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.72)",
  },
  controls: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  rail: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  railHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  railTitleWrap: {
    flex: 1,
    gap: 2,
  },
  railTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  railTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  railSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  railAction: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  railContent: {
    gap: spacing.md,
    paddingRight: spacing.xl,
  },
  railItem: {
    width: 168,
  },
  railCard: {
    flexBasis: "auto",
    width: "100%",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  resultText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  resetText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  list: {
    gap: spacing.md,
  },
  noteCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  noteIcon: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
});

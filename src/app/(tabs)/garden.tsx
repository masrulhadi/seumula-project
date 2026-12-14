import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import { GardenSearch } from "@/components/plant/GardenSearch";
import { PlantTile } from "@/components/plant/PlantTile";
import {
  ChipSelect,
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  maxContentWidth,
  useFloatingTabBarSpace,
  colors,
  radius,
  spacing,
  type ChipOption,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { listMyPlants } from "@/services/plants";
import type { UserPlant } from "@/types/database";

type LocationFilter = "semua" | "terang" | "teduh";
type SortValue = "terbaru" | "nama";

const LOCATION_FILTERS: ChipOption<LocationFilter>[] = [
  { value: "semua", label: "Semua", icon: "apps-outline" },
  { value: "terang", label: "Terang", icon: "sunny-outline" },
  { value: "teduh", label: "Teduh", icon: "moon-outline" },
];

const SORT_OPTIONS: ChipOption<SortValue>[] = [
  { value: "terbaru", label: "Terbaru", icon: "time-outline" },
  { value: "nama", label: "Nama A–Z", icon: "text-outline" },
];

function byNewest(a: UserPlant, b: UserPlant) {
  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
}

function byName(a: UserPlant, b: UserPlant) {
  return a.nickname.localeCompare(b.nickname, "id", { sensitivity: "base" });
}

export default function GardenScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const { width: windowWidth } = useWindowDimensions();
  const [plants, setPlants] = useState<UserPlant[]>([]);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<LocationFilter>("semua");
  const [sort, setSort] = useState<SortValue>("terbaru");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPlants = useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    listMyPlants()
      .then((data) => {
        if (active) {
          setPlants(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat kebun."));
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

  useFocusEffect(loadPlants);

  const locationCounts = useMemo(() => {
    let terang = 0;
    let teduh = 0;

    for (const plant of plants) {
      if (plant.location_type === "terang") {
        terang += 1;
      } else if (plant.location_type === "teduh") {
        teduh += 1;
      }
    }

    return { terang, teduh };
  }, [plants]);

  const visiblePlants = useMemo(() => {
    const term = query.trim().toLowerCase();

    const filtered = plants.filter((plant) => {
      if (location !== "semua" && plant.location_type !== location) {
        return false;
      }

      if (!term) {
        return true;
      }

      return [plant.nickname, plant.species_name].some((value) =>
        value?.toLowerCase().includes(term),
      );
    });

    return filtered.sort(sort === "nama" ? byName : byNewest);
  }, [plants, query, location, sort]);

  const isFiltering = query.trim().length > 0 || location !== "semua";
  const contentWidth = Math.max(
    0,
    Math.min(windowWidth, maxContentWidth) - 2 * 20,
  );
  const columns = contentWidth >= 520 ? 3 : 2;
  const tileWidth =
    contentWidth > 0
      ? (contentWidth - spacing.md * (columns - 1)) / columns
      : 0;

  function resetFilters() {
    setQuery("");
    setLocation("semua");
  }

  return (
    <Screen bottomInset={tabBarSpace}>
      <View style={styles.hero}>
        <Ionicons
          name="leaf"
          size={132}
          color={colors.white}
          style={styles.heroLeaf}
        />

        <View style={styles.heroTop}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <Ionicons name="leaf" size={13} color={colors.white} />
            </View>
            <Text style={styles.eyebrow}>SEUMULA</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tambah tanaman baru"
            onPress={() => router.push("/plant/new")}
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add" size={17} color={colors.primary} />
            <Text style={styles.addLabel}>Tambah</Text>
          </Pressable>
        </View>

        <View style={styles.heroText}>
          <Text accessibilityRole="header" style={styles.title}>
            Kebun Saya
          </Text>
          <Text style={styles.subtitle}>
            {plants.length > 0
              ? "Ruang kecil untuk merawat dan mengamati pertumbuhan tanamanmu."
              : "Koleksi tanaman rumahanmu ada di sini."}
          </Text>
        </View>

        {!isLoading && !error ? (
          <View style={styles.stats}>
            <Stat value={plants.length} label="Tanaman" />
            <View style={styles.statDivider} />
            <Stat value={locationCounts.terang} label="Terang" />
            <View style={styles.statDivider} />
            <Stat value={locationCounts.teduh} label="Teduh" />
          </View>
        ) : null}
      </View>

      {isLoading ? (
        <LoadingView message="Memuat kebun…" />
      ) : error ? (
        <ErrorView message={error} onRetry={loadPlants} />
      ) : plants.length === 0 ? (
        <EmptyState
          icon="leaf-outline"
          title="Kebunmu masih kosong"
          description="Tambahkan tanaman pertama, lengkap dengan foto dan lokasi perawatannya."
          actionLabel="Tambah tanaman pertama"
          onAction={() => router.push("/plant/new")}
        />
      ) : (
        <>
          <View style={styles.controls}>
            <GardenSearch value={query} onChangeText={setQuery} />
            <ChipSelect
              label="Lokasi"
              options={LOCATION_FILTERS}
              value={location}
              onChange={setLocation}
            />
            <ChipSelect
              label="Urutkan"
              options={SORT_OPTIONS}
              value={sort}
              onChange={setSort}
            />
          </View>

          <View style={styles.resultRow}>
            <View style={styles.resultLabel}>
              <Ionicons name="grid-outline" size={13} color={colors.textSubtle} />
              <Text style={styles.resultText}>
                {isFiltering
                  ? `${visiblePlants.length} dari ${plants.length} tanaman`
                  : `${plants.length} tanaman`}
              </Text>
            </View>

            {isFiltering ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset pencarian dan filter lokasi"
                hitSlop={8}
                onPress={resetFilters}
                style={({ pressed }) => [
                  styles.resetButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="refresh" size={13} color={colors.primary} />
                <Text style={styles.resetLabel}>Reset</Text>
              </Pressable>
            ) : null}
          </View>

          {visiblePlants.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title="Tanaman tidak ditemukan"
              description="Coba kata kunci lain atau hapus filter lokasi."
              actionLabel="Reset pencarian"
              onAction={resetFilters}
            />
          ) : (
            <View style={styles.grid}>
              {visiblePlants.map((plant) => (
                <PlantTile
                  key={plant.id}
                  plant={plant}
                  width={tileWidth}
                  onPress={() => router.push(`/plant/${plant.id}`)}
                />
              ))}
            </View>
          )}

          <View style={styles.tip}>
            <View style={styles.tipIcon}>
              <Ionicons
                name="sparkles-outline"
                size={16}
                color={colors.primary}
              />
            </View>
            <View style={styles.tipBody}>
              <Text style={styles.tipTitle}>Kebun yang rapi, perawatan yang tenang</Text>
              <Text style={styles.tipText}>
                Ketuk tanaman untuk membuka detail, melihat jadwal perawatan,
                dan mencatat pertumbuhannya.
              </Text>
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

type StatProps = {
  value: number;
  label: string;
};

function Stat({ value, label }: StatProps) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    overflow: "hidden",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
  },
  heroLeaf: {
    position: "absolute",
    top: -34,
    right: -28,
    opacity: 0.12,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  brandIcon: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
    color: "rgba(255,255,255,0.72)",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  addLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.primary,
  },
  heroText: {
    gap: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.9,
    color: colors.white,
  },
  subtitle: {
    maxWidth: 460,
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,0.78)",
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.18)",
  },
  stat: {
    flex: 1,
    gap: 1,
  },
  statDivider: {
    width: 1,
    height: 26,
    marginHorizontal: spacing.md,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  statValue: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.white,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.2,
    color: "rgba(255,255,255,0.7)",
  },
  controls: {
    gap: spacing.lg,
    marginTop: spacing.xl,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  resultLabel: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  resultText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.textSubtle,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 32,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  resetLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  pressed: {
    opacity: 0.75,
  },
  list: {
    gap: spacing.md,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  tipIcon: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  tipBody: {
    flex: 1,
    gap: 3,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.text,
  },
  tipText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
});

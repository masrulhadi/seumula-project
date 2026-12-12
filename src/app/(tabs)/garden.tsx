import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GardenSearch } from "@/components/plant/GardenSearch";
import { PlantCard } from "@/components/plant/PlantCard";
import {
  Button,
  ChipSelect,
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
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

  function resetFilters() {
    setQuery("");
    setLocation("semua");
  }

  return (
    <Screen bottomInset={tabBarSpace}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>SEUMULA</Text>
          <Text style={styles.title}>Kebun Saya</Text>
          <Text style={styles.subtitle}>
            {plants.length > 0
              ? `${plants.length} tanaman dirawat`
              : "Koleksi tanaman rumahanmu ada di sini."}
          </Text>
        </View>
        <Button
          title="Tambah"
          size="sm"
          onPress={() => router.push("/plant/new")}
        />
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
            <Text style={styles.resultText}>
              {isFiltering
                ? `${visiblePlants.length} dari ${plants.length} tanaman`
                : `${plants.length} tanaman`}
            </Text>
            {isFiltering ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Reset pencarian dan filter lokasi"
                hitSlop={8}
                onPress={resetFilters}
                style={({ pressed }) => [pressed && styles.pressed]}
              >
                <Text style={styles.resetText}>Reset</Text>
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
            <View style={styles.list}>
              {visiblePlants.map((plant) => (
                <PlantCard
                  key={plant.id}
                  plant={plant}
                  onPress={() => router.push(`/plant/${plant.id}`)}
                />
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.accent,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
  },
  controls: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
});

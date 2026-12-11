import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { PlantCard } from "@/components/plant/PlantCard";
import {
  Button,
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { listMyPlants } from "@/services/plants";
import type { UserPlant } from "@/types/database";

export default function GardenScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const [plants, setPlants] = useState<UserPlant[]>([]);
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
        <View style={styles.list}>
          {plants.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              onPress={() => router.push(`/plant/${plant.id}`)}
            />
          ))}
        </View>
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
  list: {
    gap: spacing.md,
  },
});

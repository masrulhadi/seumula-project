import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { PlantForm } from "@/components/plant/PlantForm";
import {
  ErrorView,
  LoadingView,
  Screen,
  TopBar,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { getPlant, updatePlant } from "@/services/plants";
import type { UserPlant } from "@/types/database";

export default function EditPlantScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const plantId = typeof params.id === "string" ? params.id : undefined;

  const [plant, setPlant] = useState<UserPlant | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(plantId));
  const [error, setError] = useState<string | null>(
    plantId ? null : "Tanaman tidak ditemukan.",
  );

  useEffect(() => {
    if (!plantId) {
      return;
    }

    let active = true;

    getPlant(plantId)
      .then((data) => {
        if (active) {
          setPlant(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat tanaman."));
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
  }, [plantId]);

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title="Ubah Tanaman"
        subtitle={plant?.nickname}
        backTo={plantId ? `/plant/${plantId}` : "/garden"}
      />

      {isLoading ? (
        <LoadingView message="Memuat tanaman…" />
      ) : error || !plant ? (
        <ErrorView
          message={error ?? "Tanaman tidak ditemukan."}
          onRetry={() => router.replace("/garden")}
        />
      ) : (
        <View style={styles.content}>
          <PlantForm
            initialValues={{
              nickname: plant.nickname,
              species_name: plant.species_name ?? "",
              location_type:
                plant.location_type === "terang" ||
                plant.location_type === "teduh"
                  ? plant.location_type
                  : null,
              photo_url: plant.photo_url,
              catalog_id: plant.catalog_id,
            }}
            submitLabel="Simpan perubahan"
            onSubmit={async (input) => {
              await updatePlant(plant.id, input);
              router.replace(`/plant/${plant.id}`);
            }}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xl,
  },
});

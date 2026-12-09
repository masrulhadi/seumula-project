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
import { getCatalogItem } from "@/services/catalog";
import { createPlant } from "@/services/plants";
import type { PlantCatalog } from "@/types/database";

export default function NewPlantScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ catalog_id?: string }>();
  const catalogId =
    typeof params.catalog_id === "string" ? params.catalog_id : undefined;

  const [catalog, setCatalog] = useState<PlantCatalog | null>(null);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(Boolean(catalogId));
  const [catalogError, setCatalogError] = useState<string | null>(null);

  useEffect(() => {
    if (!catalogId) {
      return;
    }

    let active = true;
    getCatalogItem(catalogId)
      .then((item) => {
        if (active) {
          setCatalog(item);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setCatalogError(
            errorMessage(loadError, "Gagal memuat data katalog."),
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingCatalog(false);
        }
      });

    return () => {
      active = false;
    };
  }, [catalogId]);

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title="Tambah Tanaman"
        subtitle="Isi data dasar tanamanmu"
        backTo="/garden"
      />

      {isLoadingCatalog ? (
        <LoadingView message="Mengambil data katalog…" />
      ) : catalogError ? (
        <ErrorView
          message={catalogError}
          onRetry={() => router.replace("/plant/new")}
        />
      ) : (
        <View style={styles.content}>
          <PlantForm
            initialValues={
              catalog
                ? {
                    nickname: catalog.common_name,
                    species_name: catalog.scientific_name ?? "",
                    catalog_id: catalog.id,
                  }
                : undefined
            }
            catalogName={catalog?.common_name}
            submitLabel="Tambah ke kebun"
            onSubmit={async (input) => {
              const plant = await createPlant(input);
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

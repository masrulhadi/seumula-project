import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { PlantJournal } from "@/components/journal/PlantJournal";
import { CareScheduleEditor } from "@/components/care/CareScheduleEditor";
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
import { confirmAction } from "@/lib/confirm";
import { errorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { deletePlant, getPlant } from "@/services/plants";
import { useAuthStore } from "@/stores/auth";
import type { UserPlant } from "@/types/database";

const LOCATION_LABEL: Record<string, string> = {
  terang: "Terang",
  teduh: "Teduh",
};

export default function PlantDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const plantId = typeof params.id === "string" ? params.id : undefined;

  const [plant, setPlant] = useState<UserPlant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const viewerId = useAuthStore((state) => state.session?.user.id);
  const isOwner = Boolean(viewerId && plant && plant.user_id === viewerId);

  const loadPlant = useCallback(() => {
    if (!plantId) {
      setError("Tanaman tidak ditemukan.");
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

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

  useFocusEffect(loadPlant);

  async function handleDelete() {
    if (!plant) {
      return;
    }

    const confirmed = await confirmAction(
      "Hapus tanaman?",
      `${plant.nickname} beserta jadwal dan jurnalnya akan dihapus. Tindakan ini tidak bisa dibatalkan.`,
    );

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError(null);

    try {
      await deletePlant(plant.id);
      router.replace("/garden");
    } catch (deleteError) {
      setError(errorMessage(deleteError, "Gagal menghapus tanaman."));
      setIsDeleting(false);
    }
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title={plant?.nickname ?? "Detail Tanaman"}
        subtitle={plant?.species_name ?? undefined}
        backTo="/garden"
      />

      {isLoading ? (
        <LoadingView message="Memuat tanaman…" />
      ) : error && !plant ? (
        <ErrorView message={error} onRetry={loadPlant} />
      ) : plant ? (
        <View style={styles.content}>
          {plant.photo_url ? (
            <Image
              source={{ uri: plant.photo_url }}
              style={styles.photo}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.photo, styles.photoFallback]}>
              <Ionicons name="leaf-outline" size={48} color={colors.primary} />
              <Text style={styles.photoFallbackText}>Belum ada foto</Text>
            </View>
          )}

          <View style={styles.titleRow}>
            <View style={styles.titleWrap}>
              <Text style={styles.nickname}>{plant.nickname}</Text>
              {plant.species_name ? (
                <Text style={styles.species}>{plant.species_name}</Text>
              ) : null}
            </View>
            {plant.location_type ? (
              <Badge
                label={LOCATION_LABEL[plant.location_type] ?? plant.location_type}
                tone="neutral"
                icon={
                  plant.location_type === "terang"
                    ? "sunny-outline"
                    : "moon-outline"
                }
              />
            ) : null}
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.danger}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Card>
            <Text style={styles.cardTitle}>Informasi</Text>
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.textMuted} />
              <Text style={styles.infoText}>
                Ditambahkan {formatDate(plant.created_at)}
              </Text>
            </View>
            {plant.catalog_id ? (
              <View style={styles.infoRow}>
                <Ionicons name="book-outline" size={18} color={colors.textMuted} />
                <Text style={styles.infoText}>
                  Terhubung ke katalog tanaman.
                </Text>
              </View>
            ) : null}
          </Card>

          {isOwner ? (
            <View style={styles.actions}>
              <Button
                title="Ubah tanaman"
                variant="secondary"
                onPress={() => router.push(`/plant/${plant.id}/edit`)}
                style={styles.actionButton}
              />
              <Button
                title="Hapus"
                variant="danger"
                onPress={() => void handleDelete()}
                loading={isDeleting}
                disabled={isDeleting}
                style={styles.actionButton}
              />
            </View>
          ) : null}

          {plant.catalog_id ? (
            <Button
              title="Lihat di Ensiklopedia"
              variant="ghost"
              onPress={() => router.push(`/catalog/${plant.catalog_id}`)}
            />
          ) : null}

          {isOwner ? (
            <>
              <CareScheduleEditor plantId={plant.id} />

              <View style={styles.journal}>
                <PlantJournal plantId={plant.id} />
              </View>
            </>
          ) : null}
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
    height: 240,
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
  nickname: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: colors.text,
  },
  species: {
    fontSize: 15,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
  },
  journal: {
    marginTop: spacing.sm,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.danger,
  },
});

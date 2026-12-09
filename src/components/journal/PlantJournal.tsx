import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Button,
  Card,
  EmptyState,
  Input,
  PhotoPicker,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import type { IconName } from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { errorMessage } from "@/lib/errors";
import { formatDateTime } from "@/lib/format";
import { ACTION_TYPE_LABELS } from "@/lib/labels";
import { addProgressPhoto, deleteLog, listLogs } from "@/services/journal";
import type { CareLog } from "@/types/database";

type PlantJournalProps = {
  plantId: string;
};

const LOG_ICON: Record<string, IconName> = {
  water: "water-outline",
  fertilize: "nutrition-outline",
  mist: "rainy-outline",
  repot: "flower-outline",
  progress_photo: "camera-outline",
  note: "document-text-outline",
};

export function PlantJournal({ plantId }: PlantJournalProps) {
  const [logs, setLogs] = useState<CareLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    listLogs(plantId)
      .then((data) => {
        if (active) {
          setLogs(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat jurnal."));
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

  useFocusEffect(load);

  async function saveProgress() {
    if (!photoUrl) {
      setError("Pilih foto progres terlebih dahulu.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await addProgressPhoto(plantId, photoUrl, notes);
      setPhotoUrl(null);
      setNotes("");
      setIsFormOpen(false);
      const data = await listLogs(plantId);
      setLogs(data);
    } catch (saveError) {
      setError(errorMessage(saveError, "Gagal menyimpan foto progres."));
    } finally {
      setIsSaving(false);
    }
  }

  async function removeLog(log: CareLog) {
    const confirmed = await confirmAction(
      "Hapus catatan jurnal?",
      "Catatan ini akan dihapus dari timeline tanaman.",
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(log.id);
    setError(null);

    try {
      await deleteLog(log.id);
      setLogs((current) => current.filter((item) => item.id !== log.id));
    } catch (deleteError) {
      setError(errorMessage(deleteError, "Gagal menghapus catatan jurnal."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Jurnal tanaman</Text>
          <Text style={styles.subtitle}>
            Riwayat perawatan dan foto progres.
          </Text>
        </View>
        <Button
          title={isFormOpen ? "Tutup" : "Tambah foto"}
          size="sm"
          variant="secondary"
          onPress={() => setIsFormOpen((open) => !open)}
        />
      </View>

      {isFormOpen ? (
        <View style={styles.form}>
          <PhotoPicker
            label="Foto progres"
            value={photoUrl}
            onChange={setPhotoUrl}
            hint="Ambil atau pilih foto tanaman hari ini."
          />
          <Input
            label="Catatan (opsional)"
            placeholder="mis. Daun baru muncul, tunas bertambah"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={styles.noteInput}
            editable={!isSaving}
          />
          <Button
            title="Simpan ke jurnal"
            onPress={() => void saveProgress()}
            loading={isSaving}
            disabled={isSaving}
            fullWidth
          />
        </View>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {isLoading ? (
        <Text style={styles.muted}>Memuat jurnal…</Text>
      ) : logs.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="Jurnal masih kosong"
          description="Tugas yang kamu selesaikan dan foto progres akan muncul di sini."
        />
      ) : (
        <View style={styles.timeline}>
          {logs.map((log, index) => (
            <View key={log.id} style={styles.entry}>
              <View style={styles.rail}>
                <View style={styles.dot}>
                  <Ionicons
                    name={LOG_ICON[log.action_type] ?? "leaf-outline"}
                    size={15}
                    color={colors.primary}
                  />
                </View>
                {index < logs.length - 1 ? <View style={styles.line} /> : null}
              </View>

              <View style={styles.entryBody}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>
                    {ACTION_TYPE_LABELS[log.action_type] ?? log.action_type}
                  </Text>
                  <Text style={styles.entryTime}>
                    {formatDateTime(log.logged_at)}
                  </Text>
                </View>

                {log.notes ? (
                  <Text style={styles.entryNotes}>{log.notes}</Text>
                ) : null}

                {log.photo_url ? (
                  <Image
                    source={{ uri: log.photo_url }}
                    style={styles.photo}
                    contentFit="cover"
                    transition={150}
                  />
                ) : null}

                {log.action_type === "progress_photo" ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Hapus catatan jurnal"
                    disabled={deletingId === log.id}
                    onPress={() => void removeLog(log)}
                    style={({ pressed }) => [
                      styles.delete,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={14}
                      color={colors.danger}
                    />
                    <Text style={styles.deleteLabel}>Hapus</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  form: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  noteInput: {
    minHeight: 84,
    textAlignVertical: "top",
    paddingTop: spacing.md,
  },
  error: {
    fontSize: 12,
    color: colors.danger,
  },
  muted: {
    fontSize: 13,
    color: colors.textMuted,
  },
  timeline: {
    gap: 0,
  },
  entry: {
    flexDirection: "row",
    gap: spacing.md,
  },
  rail: {
    width: 28,
    alignItems: "center",
  },
  dot: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: 2,
    backgroundColor: colors.border,
  },
  entryBody: {
    flex: 1,
    gap: spacing.xs,
    paddingBottom: spacing.lg,
  },
  entryHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  entryTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  entryTime: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  entryNotes: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  photo: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  delete: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingVertical: 2,
  },
  deleteLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.danger,
  },
  pressed: {
    opacity: 0.6,
  },
});

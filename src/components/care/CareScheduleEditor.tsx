import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

import {
  Button,
  Card,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import type { IconName } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { TASK_TYPE_LABELS } from "@/lib/labels";
import {
  listPlantSchedules,
  updateSchedule,
  type UpdateScheduleInput,
} from "@/services/care";
import type { CareSchedule } from "@/types/database";

type Draft = {
  intervalDays: number;
  isActive: boolean;
};

type CareScheduleEditorProps = {
  plantId: string;
};

const TASK_ICON: Record<string, IconName> = {
  water: "water-outline",
  fertilize: "nutrition-outline",
  mist: "rainy-outline",
  repot: "flower-outline",
};

function boundsFor(taskType: string): { min: number; max: number; step: number } {
  switch (taskType) {
    case "water":
    case "mist":
      return { min: 1, max: 30, step: 1 };
    case "fertilize":
      return { min: 7, max: 180, step: 5 };
    default:
      return { min: 7, max: 365, step: 7 };
  }
}

function toDrafts(schedules: CareSchedule[]): Record<string, Draft> {
  return Object.fromEntries(
    schedules.map((schedule) => [
      schedule.id,
      {
        intervalDays: schedule.interval_days,
        isActive: schedule.is_active,
      },
    ]),
  );
}

export function CareScheduleEditor({ plantId }: CareScheduleEditorProps) {
  const [schedules, setSchedules] = useState<CareSchedule[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    listPlantSchedules(plantId)
      .then((data) => {
        if (active) {
          setSchedules(data);
          setDrafts(toDrafts(data));
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat jadwal perawatan."));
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

  const changes = useMemo(() => {
    const result: { schedule: CareSchedule; input: UpdateScheduleInput }[] = [];

    for (const schedule of schedules) {
      const draft = drafts[schedule.id];
      if (!draft) {
        continue;
      }

      if (
        draft.intervalDays !== schedule.interval_days ||
        draft.isActive !== schedule.is_active
      ) {
        result.push({
          schedule,
          input: {
            intervalDays: draft.intervalDays,
            isActive: draft.isActive,
          },
        });
      }
    }

    return result;
  }, [drafts, schedules]);

  function adjust(schedule: CareSchedule, direction: -1 | 1) {
    const { min, max, step } = boundsFor(schedule.task_type);

    setDrafts((current) => {
      const draft = current[schedule.id];
      if (!draft) {
        return current;
      }

      const next = Math.min(
        max,
        Math.max(min, draft.intervalDays + direction * step),
      );

      return {
        ...current,
        [schedule.id]: { ...draft, intervalDays: next },
      };
    });
  }

  function toggle(schedule: CareSchedule, value: boolean) {
    setDrafts((current) => {
      const draft = current[schedule.id];
      if (!draft) {
        return current;
      }

      return {
        ...current,
        [schedule.id]: { ...draft, isActive: value },
      };
    });
  }

  async function save() {
    if (changes.length === 0) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      for (const change of changes) {
        await updateSchedule(change.schedule.id, change.input);
      }

      const data = await listPlantSchedules(plantId);
      setSchedules(data);
      setDrafts(toDrafts(data));
    } catch (saveError) {
      setError(errorMessage(saveError, "Gagal menyimpan jadwal perawatan."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Card>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="alarm-outline" size={18} color={colors.primary} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Jadwal perawatan</Text>
          <Text style={styles.subtitle}>
            Atur interval dan aktifkan pengingat otomatis.
          </Text>
        </View>
      </View>

      {isLoading ? (
        <Text style={styles.muted}>Memuat jadwal…</Text>
      ) : schedules.length === 0 ? (
        <Text style={styles.muted}>
          Belum ada jadwal untuk tanaman ini. Hapus lalu tambahkan ulang untuk
          membuat jadwal default.
        </Text>
      ) : (
        <View style={styles.list}>
          {schedules.map((schedule) => {
            const draft = drafts[schedule.id];
            const { min, max } = boundsFor(schedule.task_type);

            return (
              <View key={schedule.id} style={styles.row}>
                <View style={styles.rowTop}>
                  <View style={styles.rowLabel}>
                    <Ionicons
                      name={TASK_ICON[schedule.task_type] ?? "leaf-outline"}
                      size={18}
                      color={colors.primary}
                    />
                    <Text style={styles.rowTitle}>
                      {TASK_TYPE_LABELS[schedule.task_type] ??
                        schedule.task_type}
                    </Text>
                  </View>
                  <Switch
                    value={draft?.isActive ?? schedule.is_active}
                    onValueChange={(value) => toggle(schedule, value)}
                    disabled={isSaving}
                    trackColor={{
                      false: colors.border,
                      true: colors.primarySoft,
                    }}
                    thumbColor={
                      (draft?.isActive ?? schedule.is_active)
                        ? colors.primary
                        : colors.textSubtle
                    }
                  />
                </View>

                <View style={styles.rowBottom}>
                  <Text style={styles.dueText}>
                    {(draft?.isActive ?? schedule.is_active)
                      ? `Berikutnya ${formatDate(schedule.next_due_date)}`
                      : "Pengingat nonaktif"}
                  </Text>

                  <View style={styles.stepper}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Kurangi interval ${
                        TASK_TYPE_LABELS[schedule.task_type] ?? ""
                      }`}
                      disabled={
                        isSaving || (draft?.intervalDays ?? min) <= min
                      }
                      onPress={() => adjust(schedule, -1)}
                      style={({ pressed }) => [
                        styles.stepButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Ionicons
                        name="remove"
                        size={16}
                        color={colors.primary}
                      />
                    </Pressable>

                    <Text style={styles.interval}>
                      Setiap {draft?.intervalDays ?? schedule.interval_days} hari
                    </Text>

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Tambah interval ${
                        TASK_TYPE_LABELS[schedule.task_type] ?? ""
                      }`}
                      disabled={
                        isSaving || (draft?.intervalDays ?? max) >= max
                      }
                      onPress={() => adjust(schedule, 1)}
                      style={({ pressed }) => [
                        styles.stepButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Ionicons name="add" size={16} color={colors.primary} />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {changes.length > 0 ? (
        <Button
          title="Simpan jadwal"
          onPress={() => void save()}
          loading={isSaving}
          disabled={isSaving}
          fullWidth
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  headerIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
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
  list: {
    gap: spacing.md,
  },
  row: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  rowTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  rowLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  rowBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  dueText: {
    flex: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  stepButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.6,
  },
  interval: {
    minWidth: 96,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },
  muted: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  error: {
    fontSize: 12,
    color: colors.danger,
  },
});

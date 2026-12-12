import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

import { TaskCard } from "@/components/care/TaskCard";
import {
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { getReminderPermission } from "@/services/notifications";
import { useTasksStore } from "@/stores/tasks";

type ReminderPermission = "granted" | "denied" | "undetermined" | null;

const PERMISSION_TEXT: Record<string, string> = {
  granted:
    "Pengingat lokal aktif: pukul 08.00 untuk tugas 7 hari ke depan.",
  denied:
    "Izin notifikasi diblokir. Aktifkan di pengaturan perangkat agar pengingat muncul.",
  undetermined:
    "Izin notifikasi belum diberikan. Pengingat muncul setelah izin diaktifkan.",
};

export default function HomeScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const tasks = useTasksStore((state) => state.tasks);
  const isLoading = useTasksStore((state) => state.isLoading);
  const error = useTasksStore((state) => state.error);
  const completingId = useTasksStore((state) => state.completingId);
  const load = useTasksStore((state) => state.load);
  const complete = useTasksStore((state) => state.complete);
  const [permission, setPermission] = useState<ReminderPermission>(null);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web") {
        return;
      }

      let active = true;

      getReminderPermission()
        .then((status) => {
          if (active) {
            setPermission(status);
          }
        })
        .catch(() => {
          if (active) {
            setPermission(null);
          }
        });

      return () => {
        active = false;
      };
    }, []),
  );

  const groups = useMemo(
    () => [
      {
        key: "overdue",
        title: "Terlambat",
        tasks: tasks.filter((task) => task.status === "overdue"),
      },
      {
        key: "today",
        title: "Hari ini",
        tasks: tasks.filter((task) => task.status === "today"),
      },
      {
        key: "upcoming",
        title: "Mendatang",
        tasks: tasks.filter((task) => task.status === "upcoming"),
      },
    ],
    [tasks],
  );

  const overdueCount = groups[0].tasks.length;
  const todayCount = groups[1].tasks.length;

  const subtitle =
    tasks.length === 0
      ? "Semua perawatan tanamanmu beres."
      : overdueCount > 0
        ? `${overdueCount} terlambat · ${todayCount} jatuh tempo hari ini`
        : todayCount > 0
          ? `${todayCount} tugas jatuh tempo hari ini`
          : "Tidak ada tugas hari ini, tetap semangat merawat.";

  return (
    <Screen bottomInset={tabBarSpace}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SEUMULA</Text>
        <Text style={styles.title}>Tugas Hari Ini</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      {Platform.OS !== "web" ? (
        <View style={styles.note}>
          <Ionicons
            name={
              permission === "granted"
                ? "notifications-outline"
                : "notifications-off-outline"
            }
            size={16}
            color={permission === "granted" ? colors.primary : colors.textMuted}
          />
          <Text style={styles.noteText}>
            {PERMISSION_TEXT[permission ?? "undetermined"]}
          </Text>
        </View>
      ) : null}

      {isLoading && tasks.length === 0 ? (
        <LoadingView message="Memuat tugas perawatan…" />
      ) : error && tasks.length === 0 ? (
        <ErrorView message={error} onRetry={() => void load()} />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="today-outline"
          title="Tidak ada tugas"
          description="Tambahkan tanaman ke kebun, jadwal siram dan pupuk akan dibuat otomatis."
          actionLabel="Buka kebun"
          onAction={() => router.push("/garden")}
        />
      ) : (
        <View style={styles.content}>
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

          {groups.map((group) =>
            group.tasks.length > 0 ? (
              <View key={group.key} style={styles.group}>
                <View style={styles.groupHeader}>
                  <Text
                    style={[
                      styles.groupTitle,
                      group.key === "overdue" && styles.groupTitleOverdue,
                    ]}
                  >
                    {group.title}
                  </Text>
                  <Text style={styles.groupCount}>{group.tasks.length}</Text>
                </View>

                {group.tasks.map((task) => (
                  <TaskCard
                    key={task.schedule.id}
                    task={task}
                    isCompleting={completingId === task.schedule.id}
                    onDone={() => void complete(task.schedule.id)}
                  />
                ))}
              </View>
            ) : null,
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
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
    lineHeight: 20,
    color: colors.textMuted,
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xl,
  },
  group: {
    gap: spacing.sm,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  groupTitleOverdue: {
    color: colors.danger,
  },
  groupCount: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSubtle,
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

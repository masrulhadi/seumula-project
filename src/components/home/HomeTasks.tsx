import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import type { IconName } from "@/components/ui/theme";
import { formatDate } from "@/lib/format";
import { TASK_TYPE_LABELS } from "@/lib/labels";
import type { CareTask } from "@/services/care";
import { HomeButton, HomeHeading, HomePill, HomeState, HomeText } from "./HomeElements";
import { taskCounts, type TaskFilter } from "./HomeStats";
import { homeColors as c, homeStyles as s } from "./homeTheme";
import type { HomeResource } from "./useHomeData";

const taskIcons: Record<string, IconName> = {
  water: "water-outline", fertilize: "nutrition-outline", mist: "rainy-outline", repot: "flower-outline",
};

export function taskDueLabel(task: CareTask) {
  if (task.status === "overdue") return `Terlambat ${Math.abs(task.daysUntil)} hari`;
  if (task.status === "today") return "Hari ini";
  if (task.daysUntil === 1) return "Besok";
  return `${task.daysUntil} hari lagi`;
}

export function HomeTasks({ resource, filter, onFilter, onComplete, completingId, date, success, actionError }: {
  resource: HomeResource<CareTask[]>;
  filter: TaskFilter;
  onFilter: (filter: TaskFilter) => void;
  onComplete: (id: string, name: string) => void;
  completingId: string | null;
  date: string;
  success: string | null;
  actionError: string | null;
}) {
  const router = useRouter();
  const [expandedFilter, setExpandedFilter] = useState<TaskFilter | null>(null);
  const { data, error, isLoading, reload } = resource;
  const counts = taskCounts(data ?? []);
  const filtered = (data ?? []).filter((task) => filter === "all" || task.status === filter);
  const visible = expandedFilter === filter ? filtered : filtered.slice(0, 4);
  const filters: { key: TaskFilter; label: string; count: number }[] = [
    { key: "all", label: "Semua", count: data?.length ?? 0 },
    { key: "overdue", label: "Terlambat", count: counts.overdue },
    { key: "today", label: "Hari ini", count: counts.today },
    { key: "upcoming", label: "Mendatang", count: counts.upcoming },
  ];

  return (
    <View style={s.section} testID="home-tasks">
      <HomeHeading title="Tugas Hari Ini" subtitle={date} />
      {data ? (
        <View style={styles.filters}>
          {filters.map((item) => (
            <Pressable key={item.key} accessibilityRole="button" accessibilityLabel={`Tampilkan ${item.label.toLowerCase()}`} accessibilityState={{ selected: filter === item.key }} onPress={() => onFilter(item.key)}
              style={({ pressed }) => [styles.filter, filter === item.key && styles.filterActive, pressed && s.pressed]}>
              <HomeText variant="label" tone={filter === item.key ? "surface" : "body"}>{item.label} {item.count}</HomeText>
            </Pressable>
          ))}
        </View>
      ) : null}
      {success || actionError ? (
        <View accessibilityLiveRegion="polite" style={[styles.message, { backgroundColor: actionError ? c.dangerSoft : c.pale }]}>
          <Ionicons name={actionError ? "alert-circle-outline" : "checkmark-circle-outline"} size={18} color={actionError ? c.danger : c.green} />
          <HomeText style={s.grow} tone={actionError ? "danger" : "green"}>{actionError || success}</HomeText>
        </View>
      ) : null}
      {error ? <HomeState error={error} title="Jadwal perawatan" onPress={() => void reload()} /> : null}
      {!data && !error ? <HomeState loading={isLoading} title="Jadwal perawatan" description="Menyiapkan jadwal tanamanmu." /> : data && filtered.length === 0 ? (
        <HomeState
          title={data.length === 0 ? "Belum ada jadwal perawatan" : filter === "overdue" ? "Tidak ada tugas terlambat" : filter === "today" ? "Hari ini sudah beres" : "Belum ada tugas mendatang"}
          description={data.length === 0 ? "Tambahkan tanaman, lalu jadwal siram dan pupuk akan disiapkan untukmu." : "Lihat tab lainnya untuk mengecek jadwal perawatan tanamanmu."}
          action={data.length === 0 ? "Buka kebun" : "Lihat semua tugas"}
          onPress={() => data.length === 0 ? router.push("/garden") : onFilter("all")}
        />
      ) : null}
      {visible.map((task) => {
        const overdue = task.status === "overdue";
        const label = TASK_TYPE_LABELS[task.schedule.task_type] ?? "Rawat";
        return (
          <View key={task.schedule.id} style={[s.card, styles.task]}>
            <View style={[styles.taskIcon, { backgroundColor: overdue ? c.dangerSoft : c.pale }]}>
              <Ionicons name={taskIcons[task.schedule.task_type] ?? "leaf-outline"} size={23} color={overdue ? c.danger : c.green} />
            </View>
            <Pressable style={styles.taskBody} accessibilityRole="button" accessibilityLabel={`Lihat tanaman ${task.plant.nickname}`} onPress={() => router.push({ pathname: "/plant/[id]", params: { id: task.plant.id } })}>
              <HomeText style={styles.taskTitle} numberOfLines={2}>{label} {task.plant.nickname}</HomeText>
              <HomeText variant="caption" tone={overdue ? "danger" : "green"}>{taskDueLabel(task)}</HomeText>
              <HomeText variant="caption" tone="muted">{formatDate(`${task.schedule.next_due_date}T12:00:00`)}</HomeText>
            </Pressable>
            {task.status !== "upcoming" ? (
              <HomeButton secondary label="Selesai" icon="checkmark" busy={completingId === task.schedule.id} disabled={!!completingId && completingId !== task.schedule.id} onPress={() => onComplete(task.schedule.id, task.plant.nickname)} />
            ) : <HomePill label="Terjadwal" tone="neutral" />}
          </View>
        );
      })}
      {filtered.length > 4 ? <HomeButton secondary label={expandedFilter === filter ? "Tampilkan lebih sedikit" : `Lihat semua tugas (${filtered.length})`} icon={expandedFilter === filter ? "chevron-up" : "chevron-down"} onPress={() => setExpandedFilter(expandedFilter === filter ? null : filter)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  filter: { minHeight: 44, justifyContent: "center", paddingHorizontal: 13, paddingVertical: 8, borderRadius: 100, backgroundColor: c.inset },
  filterActive: { backgroundColor: c.dark },
  message: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14, borderRadius: 20 },
  task: { flexDirection: "row", alignItems: "center", padding: 16, gap: 10 },
  taskIcon: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22 },
  taskBody: { flex: 1, minWidth: 0, minHeight: 48, justifyContent: "center", gap: 2 },
  taskTitle: { fontSize: 16, fontWeight: "600", lineHeight: 21 },
});

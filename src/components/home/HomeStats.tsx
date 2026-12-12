import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import type { IconName } from "@/components/ui/theme";
import type { CareTask } from "@/services/care";
import { HomeText } from "./HomeElements";
import { homeColors as c, homeStyles as s } from "./homeTheme";

export type TaskFilter = "all" | "today" | "overdue" | "upcoming";

export function taskCounts(tasks: CareTask[]) {
  return {
    today: tasks.filter((task) => task.status === "today").length,
    overdue: tasks.filter((task) => task.status === "overdue").length,
    upcoming: tasks.filter((task) => task.status === "upcoming").length,
  };
}

export function HomeStats({ plantCount, tasks, wide, onPlants, onTasks }: {
  plantCount: number | undefined;
  tasks: CareTask[] | null;
  wide: boolean;
  onPlants: () => void;
  onTasks: (filter: TaskFilter) => void;
}) {
  const counts = tasks ? taskCounts(tasks) : null;
  const items: { label: string; value?: number; note: string; icon: IconName; tone: "green" | "amber" | "danger"; onPress: () => void }[] = [
    { label: "Total Tanaman", value: plantCount, note: "Kebunmu", icon: "leaf-outline", tone: "green", onPress: onPlants },
    { label: "Tugas Hari Ini", value: counts?.today, note: "Hari ini", icon: "water-outline", tone: "amber", onPress: () => onTasks("today") },
    { label: "Jadwal Mendatang", value: counts?.upcoming, note: "Terjadwal", icon: "calendar-outline", tone: "green", onPress: () => onTasks("upcoming") },
    { label: "Perawatan Terlambat", value: counts?.overdue, note: counts?.overdue ? "Perlu aksi" : "Cek jadwal", icon: "alert-circle-outline", tone: counts?.overdue ? "danger" : "green", onPress: () => onTasks("overdue") },
  ];

  return (
    <View style={styles.grid}>
      {items.map((item) => {
        const value = item.value === undefined ? "—" : String(item.value);
        return (
          <Pressable key={item.label} accessibilityRole="button" accessibilityLabel={`${item.label}: ${item.value === undefined ? "belum dimuat" : value}`} onPress={item.onPress}
            style={({ pressed }) => [s.card, styles.tile, { flexBasis: wide ? "23%" : "47%" }, pressed && s.pressed]}>
            <View style={styles.top}>
              <View style={[styles.icon, { backgroundColor: item.tone === "danger" ? c.dangerSoft : item.tone === "amber" ? c.amberSoft : c.pale }]}>
                <Ionicons name={item.icon} size={19} color={c[item.tone]} />
              </View>
              <HomeText variant="label" tone={item.tone}>{item.note}</HomeText>
            </View>
            <View>
              <HomeText variant="number" tone={item.tone === "danger" && !!item.value ? "danger" : "text"}>{value}</HomeText>
              <HomeText variant="caption" tone="body">{item.label}</HomeText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { flexGrow: 1, minHeight: 134, justifyContent: "space-between", padding: 16 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 4 },
  icon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
});

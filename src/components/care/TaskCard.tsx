import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { Button, colors, radius, spacing } from "@/components/ui";
import type { IconName } from "@/components/ui";
import type { CareTask } from "@/services/care";
import { TASK_TYPE_LABELS } from "@/lib/labels";

const TASK_ICON: Record<string, IconName> = {
  water: "water-outline",
  fertilize: "nutrition-outline",
  mist: "rainy-outline",
  repot: "flower-outline",
};

type TaskCardProps = {
  task: CareTask;
  isCompleting: boolean;
  onDone: () => void;
};

function dueLabel(task: CareTask): string {
  if (task.status === "overdue") {
    const days = Math.abs(task.daysUntil);
    return days === 1 ? "Terlambat 1 hari" : `Terlambat ${days} hari`;
  }

  if (task.status === "today") {
    return "Hari ini";
  }

  if (task.daysUntil === 1) {
    return "Besok";
  }

  return `${task.daysUntil} hari lagi`;
}

export function TaskCard({ task, isCompleting, onDone }: TaskCardProps) {
  const isOverdue = task.status === "overdue";
  const label = TASK_TYPE_LABELS[task.schedule.task_type] ?? task.schedule.task_type;

  return (
    <View style={[styles.card, isOverdue && styles.cardOverdue]}>
      <View
        style={[styles.icon, isOverdue ? styles.iconOverdue : null]}
      >
        <Ionicons
          name={TASK_ICON[task.schedule.task_type] ?? "leaf-outline"}
          size={20}
          color={isOverdue ? colors.danger : colors.primary}
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {label} {task.plant.nickname}
        </Text>
        <Text style={[styles.due, isOverdue && styles.dueOverdue]}>
          {dueLabel(task)}
        </Text>
      </View>

      <Button
        title="Selesai"
        size="sm"
        variant={isOverdue ? "secondary" : "primary"}
        onPress={onDone}
        loading={isCompleting}
        disabled={isCompleting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardOverdue: {
    borderColor: colors.dangerSoft,
    backgroundColor: "#FFFDFC",
  },
  icon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  iconOverdue: {
    backgroundColor: colors.dangerSoft,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  due: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  dueOverdue: {
    color: colors.danger,
  },
});

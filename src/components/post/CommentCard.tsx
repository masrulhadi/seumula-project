import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { colors, radius, spacing } from "@/components/ui/theme";
import { relativeTime } from "@/lib/format";
import type { CommentWithAuthor } from "@/services/comments";

type CommentCardProps = {
  comment: CommentWithAuthor;
  isBest: boolean;
  canDelete: boolean;
  canMarkBest: boolean;
  isBusy?: boolean;
  onDelete: () => void;
  onToggleBest: () => void;
};

export function CommentCard({
  comment,
  isBest,
  canDelete,
  canMarkBest,
  isBusy = false,
  onDelete,
  onToggleBest,
}: CommentCardProps) {
  return (
    <View style={[styles.card, isBest && styles.cardBest]}>
      <View style={styles.header}>
        <Avatar
          uri={comment.author?.avatar_url}
          name={comment.author?.username}
          size={32}
        />
        <View style={styles.identity}>
          <Text style={styles.username} numberOfLines={1}>
            @{comment.author?.username ?? "pengguna"}
          </Text>
          <Text style={styles.time}>{relativeTime(comment.created_at)}</Text>
        </View>
        {isBest ? (
          <Badge label="Jawaban Terbaik" tone="primary" icon="checkmark-circle" />
        ) : null}
      </View>

      <Text style={styles.content}>{comment.content}</Text>

      {canDelete || canMarkBest ? (
        <View style={styles.actions}>
          {canMarkBest ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isBest ? "Batalkan jawaban terbaik" : "Tandai jawaban terbaik"
              }
              disabled={isBusy}
              onPress={onToggleBest}
              style={({ pressed }) => [
                styles.action,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isBest ? "close-circle-outline" : "checkmark-circle-outline"}
                size={16}
                color={colors.primary}
              />
              <Text style={styles.actionLabel}>
                {isBest ? "Batalkan jawaban terbaik" : "Jadikan jawaban terbaik"}
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.spacer} />

          {canDelete ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hapus komentar"
              disabled={isBusy}
              onPress={onDelete}
              style={({ pressed }) => [
                styles.action,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="trash-outline"
                size={15}
                color={colors.danger}
              />
              <Text style={[styles.actionLabel, styles.deleteLabel]}>Hapus</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardBest: {
    borderColor: colors.accent,
    backgroundColor: colors.primarySoft,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  identity: {
    flex: 1,
    gap: 1,
  },
  username: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
  },
  time: {
    fontSize: 11,
    color: colors.textSubtle,
  },
  content: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  deleteLabel: {
    color: colors.danger,
  },
  pressed: {
    opacity: 0.6,
  },
  spacer: {
    flex: 1,
  },
});

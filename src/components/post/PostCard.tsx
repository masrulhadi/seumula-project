import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { colors, radius, spacing } from "@/components/ui/theme";
import { relativeTime } from "@/lib/format";
import { POST_LABEL_LABELS } from "@/lib/labels";
import type { PostWithMeta } from "@/services/posts";

export type PostCardPost = PostWithMeta;

type PostCardProps = {
  post: PostWithMeta;
  onPress?: () => void;
  onPressAuthor?: () => void;
  onToggleLike?: () => void;
  onDelete?: () => void;
  canDelete?: boolean;
  isLiking?: boolean;
};

export function PostCard({
  post,
  onPress,
  onPressAuthor,
  onToggleLike,
  onDelete,
  canDelete = false,
  isLiking = false,
}: PostCardProps) {
  const label = POST_LABEL_LABELS[post.label] ?? post.label;

  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={
        onPress ? `Buka posting ${post.author?.username ?? "pengguna"}` : undefined
      }
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && onPress && styles.pressed]}
    >
      <View style={styles.header}>
        <Pressable
          accessibilityRole={onPressAuthor ? "button" : undefined}
          accessibilityLabel={
            onPressAuthor
              ? `Buka profil ${post.author?.username ?? "pengguna"}`
              : undefined
          }
          disabled={!onPressAuthor}
          onPress={(event) => {
            event.stopPropagation();
            onPressAuthor?.();
          }}
          style={({ pressed }) => [
            styles.authorButton,
            pressed && onPressAuthor && styles.pressed,
          ]}
        >
          <Avatar
            uri={post.author?.avatar_url}
            name={post.author?.username}
            size={38}
          />
          <View style={styles.author}>
            <Text style={styles.username} numberOfLines={1}>
              @{post.author?.username ?? "pengguna"}
            </Text>
            <Text style={styles.time}>{relativeTime(post.created_at)}</Text>
          </View>
        </Pressable>
        <Badge
          label={label}
          tone={
            post.label === "pamer"
              ? "primary"
              : post.label === "tanya"
                ? "warning"
                : "neutral"
          }
        />
      </View>

      <Text style={styles.content}>{post.content}</Text>

      {post.image_url ? (
        <Image
          source={{ uri: post.image_url }}
          style={styles.image}
          contentFit="cover"
          transition={150}
        />
      ) : null}

      {post.plant ? (
        <View style={styles.plantTag}>
          <Ionicons name="leaf-outline" size={14} color={colors.primary} />
          <Text style={styles.plantName} numberOfLines={1}>
            {post.plant.nickname}
          </Text>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            post.liked_by_me ? "Batal suka" : "Sukai posting"
          }
          disabled={!onToggleLike || isLiking}
          onPress={(event) => {
            event.stopPropagation();
            onToggleLike?.();
          }}
          style={({ pressed }) => [
            styles.action,
            pressed && styles.actionPressed,
          ]}
        >
          <Ionicons
            name={post.liked_by_me ? "heart" : "heart-outline"}
            size={19}
            color={post.liked_by_me ? colors.danger : colors.textMuted}
          />
          <Text
            style={[styles.actionLabel, post.liked_by_me && styles.likedLabel]}
          >
            {post.like_count}
          </Text>
        </Pressable>

        <View style={styles.action}>
          <Ionicons
            name="chatbubble-outline"
            size={17}
            color={colors.textMuted}
          />
          <Text style={styles.actionLabel}>{post.comment_count}</Text>
        </View>

        <View style={styles.spacer} />

        {canDelete ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hapus posting"
            onPress={(event) => {
              event.stopPropagation();
              onDelete?.();
            }}
            style={({ pressed }) => [
              styles.action,
              pressed && styles.actionPressed,
            ]}
          >
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  authorButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  author: {
    flex: 1,
    gap: 1,
  },
  username: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  time: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  image: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  plantTag: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  plantName: {
    maxWidth: 220,
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: 4,
  },
  actionPressed: {
    opacity: 0.6,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  likedLabel: {
    color: colors.danger,
  },
  spacer: {
    flex: 1,
  },
});

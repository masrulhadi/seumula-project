import { StyleSheet, Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { colors, spacing } from "@/components/ui/theme";

export type PostCardPost = {
  id: string;
  label: string;
  content: string;
  image_url?: string | null;
  created_at: string;
  author?: {
    username: string;
    avatar_url?: string | null;
  } | null;
  comment_count?: number;
  like_count?: number;
};

type PostCardProps = {
  post: PostCardPost;
};

/**
 * STUB FONDASI (pemilik: Anggota 3).
 *
 * Ganti isi komponen ini dengan kartu feed asli di branch
 * `feat/community-feed`. Pertahankan prop `post` agar profil publik
 * (Anggota 5) bisa memakainya.
 */
export function PostCard({ post }: PostCardProps) {
  return (
    <Card>
      <View style={styles.header}>
        <Text style={styles.author}>
          @{post.author?.username ?? "pengguna"}
        </Text>
        <Text style={styles.label}>{post.label}</Text>
      </View>
      <Text style={styles.content} numberOfLines={4}>
        {post.content}
      </Text>
      <Text style={styles.meta}>
        {post.comment_count ?? 0} komentar · {post.like_count ?? 0} suka
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  author: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  label: {
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
    textTransform: "uppercase",
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  meta: {
    fontSize: 12,
    color: colors.textMuted,
  },
});

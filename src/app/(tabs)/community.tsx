import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { PostCard } from "@/components/post/PostCard";
import {
  Button,
  ChipSelect,
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  spacing,
  type ChipOption,
} from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { useAuthStore } from "@/stores/auth";
import { useFeedStore } from "@/stores/feed";
import type { PostFilter } from "@/services/posts";

const FILTERS: ChipOption<PostFilter>[] = [
  { value: "semua", label: "Semua" },
  { value: "pamer", label: "Pamer" },
  { value: "tanya", label: "Tanya" },
  { value: "tips", label: "Tips" },
];

export default function CommunityScreen() {
  const router = useRouter();
  const userId = useAuthStore((state) => state.session?.user.id);
  const tabBarSpace = useFloatingTabBarSpace();

  const posts = useFeedStore((state) => state.posts);
  const label = useFeedStore((state) => state.label);
  const isLoading = useFeedStore((state) => state.isLoading);
  const isLoadingMore = useFeedStore((state) => state.isLoadingMore);
  const error = useFeedStore((state) => state.error);
  const hasMore = useFeedStore((state) => state.hasMore);
  const likingId = useFeedStore((state) => state.likingId);
  const load = useFeedStore((state) => state.load);
  const loadMore = useFeedStore((state) => state.loadMore);
  const setLabel = useFeedStore((state) => state.setLabel);
  const removePost = useFeedStore((state) => state.removePost);
  const toggleLike = useFeedStore((state) => state.toggleLike);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function handleDelete(postId: string) {
    const confirmed = await confirmAction(
      "Hapus posting?",
      "Posting beserta komentarnya akan dihapus permanen.",
    );

    if (confirmed) {
      void removePost(postId);
    }
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.eyebrow}>KOMUNITAS</Text>
          <Text style={styles.title}>Komunitas</Text>
          <Text style={styles.subtitle}>
            Pamer koleksi, tanya, dan bagikan tips dengan sesama pencinta
            tanaman.
          </Text>
        </View>
        <Button
          title="Posting"
          size="sm"
          onPress={() => router.push("/post/new")}
        />
      </View>

      <ChipSelect
        options={FILTERS}
        value={label}
        onChange={(value) => void setLabel(value)}
      />
    </View>
  );

  return (
    <Screen scroll={false}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() => router.push(`/post/${item.id}`)}
            onPressAuthor={() => router.push(`/user/${item.user_id}`)}
            onToggleLike={() => void toggleLike(item.id)}
            canDelete={Boolean(userId) && item.user_id === userId}
            onDelete={() => void handleDelete(item.id)}
            isLiking={likingId === item.id}
          />
        )}
        ListHeaderComponent={header}
        contentContainerStyle={[styles.list, { paddingBottom: tabBarSpace }]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && posts.length > 0}
            onRefresh={() => void load()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        onEndReached={() => void loadMore()}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          isLoading ? (
            <LoadingView message="Memuat feed komunitas…" />
          ) : error ? (
            <ErrorView message={error} onRetry={() => void load()} />
          ) : (
            <EmptyState
              icon="people-outline"
              title="Belum ada posting"
              description={
                label === "semua"
                  ? "Jadilah yang pertama berbagi cerita tanamanmu."
                  : "Belum ada posting dengan label ini. Coba filter lain."
              }
              actionLabel={label === "semua" ? "Buat posting" : undefined}
              onAction={
                label === "semua"
                  ? () => router.push("/post/new")
                  : undefined
              }
            />
          )
        }
        ListFooterComponent={
          isLoadingMore ? (
            <View style={styles.footer}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.footerText}>Memuat lagi…</Text>
            </View>
          ) : !hasMore && posts.length > 0 ? (
            <Text style={styles.endText}>Semua posting sudah tampil.</Text>
          ) : undefined
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 0,
  },
  header: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  titleWrap: {
    flex: 1,
    gap: spacing.xs,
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
  separator: {
    height: spacing.md,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  footerText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  endText: {
    paddingVertical: spacing.xl,
    textAlign: "center",
    fontSize: 13,
    color: colors.textSubtle,
  },
});

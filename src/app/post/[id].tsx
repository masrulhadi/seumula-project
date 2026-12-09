import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { CommentCard } from "@/components/post/CommentCard";
import { PostCard } from "@/components/post/PostCard";
import {
  Button,
  Card,
  EmptyState,
  ErrorView,
  Input,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { confirmAction } from "@/lib/confirm";
import { errorMessage } from "@/lib/errors";
import {
  addComment,
  deleteComment,
  listComments,
  markBestAnswer,
  type CommentWithAuthor,
} from "@/services/comments";
import {
  deletePost as deletePostRequest,
  getPost,
  toggleLike as toggleLikeRequest,
  type PostWithMeta,
} from "@/services/posts";
import { useAuthStore } from "@/stores/auth";

export default function PostDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const postId = typeof params.id === "string" ? params.id : undefined;
  const viewerId = useAuthStore((state) => state.session?.user.id);

  const [post, setPost] = useState<PostWithMeta | null>(null);
  const [comments, setComments] = useState<CommentWithAuthor[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(postId));
  const [error, setError] = useState<string | null>(
    postId ? null : "Posting tidak ditemukan.",
  );
  const [reloadKey, setReloadKey] = useState(0);

  const [commentText, setCommentText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) {
      return;
    }

    let active = true;

    Promise.all([getPost(postId), listComments(postId)])
      .then(([postData, commentData]) => {
        if (!active) {
          return;
        }

        if (!postData) {
          setError("Posting tidak ditemukan atau sudah dihapus.");
          return;
        }

        setPost(postData);
        setComments(commentData);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat posting."));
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
  }, [postId, reloadKey]);

  const orderedComments = useMemo(() => {
    const bestId = post?.best_comment_id;

    if (!bestId) {
      return comments;
    }

    return [...comments].sort((a, b) => {
      if (a.id === bestId) {
        return -1;
      }
      if (b.id === bestId) {
        return 1;
      }
      return 0;
    });
  }, [comments, post?.best_comment_id]);

  const isOwner = Boolean(viewerId && post && post.user_id === viewerId);
  const canMarkBest = isOwner && post?.label === "tanya";

  async function refresh() {
    if (!postId) {
      return;
    }

    const [postData, commentData] = await Promise.all([
      getPost(postId),
      listComments(postId),
    ]);

    if (postData) {
      setPost(postData);
    }
    setComments(commentData);
  }

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  async function sendComment() {
    if (!post || !commentText.trim()) {
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      await addComment(post.id, commentText);
      setCommentText("");
      await refresh();
    } catch (sendError) {
      setError(errorMessage(sendError, "Gagal mengirim komentar."));
    } finally {
      setIsSending(false);
    }
  }

  async function handleDeleteComment(comment: CommentWithAuthor) {
    const confirmed = await confirmAction(
      "Hapus komentar?",
      "Komentar ini akan dihapus permanen.",
    );

    if (!confirmed) {
      return;
    }

    setBusyCommentId(comment.id);
    setError(null);

    try {
      await deleteComment(comment.id);
      await refresh();
    } catch (deleteError) {
      setError(errorMessage(deleteError, "Gagal menghapus komentar."));
    } finally {
      setBusyCommentId(null);
    }
  }

  async function handleToggleBest(comment: CommentWithAuthor) {
    if (!post) {
      return;
    }

    const nextBest =
      post.best_comment_id === comment.id ? null : comment.id;

    setBusyCommentId(comment.id);
    setError(null);

    try {
      await markBestAnswer(post.id, nextBest);
      await refresh();
    } catch (bestError) {
      setError(errorMessage(bestError, "Gagal menandai jawaban terbaik."));
    } finally {
      setBusyCommentId(null);
    }
  }

  async function handleLike() {
    if (!post || isLiking) {
      return;
    }

    const previous = post;
    const nextLiked = !post.liked_by_me;

    setIsLiking(true);
    setPost({
      ...post,
      liked_by_me: nextLiked,
      like_count: Math.max(0, post.like_count + (nextLiked ? 1 : -1)),
    });

    try {
      const result = await toggleLikeRequest(post.id, nextLiked);
      setPost((current) =>
        current
          ? {
              ...current,
              liked_by_me: result.liked,
              like_count: result.likeCount,
            }
          : current,
      );
    } catch (likeError) {
      setPost(previous);
      setError(errorMessage(likeError, "Gagal memperbarui suka."));
    } finally {
      setIsLiking(false);
    }
  }

  async function handleDeletePost() {
    if (!post) {
      return;
    }

    const confirmed = await confirmAction(
      "Hapus posting?",
      "Posting beserta komentarnya akan dihapus permanen.",
    );

    if (!confirmed) {
      return;
    }

    setError(null);

    try {
      await deletePostRequest(post.id);
      router.replace("/community");
    } catch (deleteError) {
      setError(errorMessage(deleteError, "Gagal menghapus posting."));
    }
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title="Posting"
        subtitle={post?.author ? `@${post.author.username}` : undefined}
        backTo="/community"
      />

      {isLoading ? (
        <LoadingView message="Memuat posting…" />
      ) : error && !post ? (
        <ErrorView message={error} onRetry={retry} />
      ) : post ? (
        <View style={styles.content}>
          <PostCard
            post={post}
            onPressAuthor={() => router.push(`/user/${post.user_id}`)}
            canDelete={isOwner}
            onDelete={() => void handleDeletePost()}
            onToggleLike={() => void handleLike()}
            isLiking={isLiking}
          />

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

          <View style={styles.commentHeader}>
            <Text style={styles.commentTitle}>
              Komentar ({post.comment_count})
            </Text>
            {post.label === "tanya" ? (
              <Text style={styles.hintBest}>
                Penulis bisa memilih satu jawaban terbaik.
              </Text>
            ) : null}
          </View>

          {orderedComments.length === 0 ? (
            <EmptyState
              icon="chatbubbles-outline"
              title="Belum ada komentar"
              description="Jadi yang pertama memberi tanggapan untuk posting ini."
            />
          ) : (
            <View style={styles.comments}>
              {orderedComments.map((comment) => (
                <CommentCard
                  key={comment.id}
                  comment={comment}
                  isBest={post.best_comment_id === comment.id}
                  canDelete={Boolean(viewerId) && comment.user_id === viewerId}
                  canMarkBest={canMarkBest}
                  isBusy={busyCommentId === comment.id}
                  onDelete={() => void handleDeleteComment(comment)}
                  onToggleBest={() => void handleToggleBest(comment)}
                />
              ))}
            </View>
          )}

          <Card style={styles.form}>
            <Input
              label="Tulis komentar"
              placeholder="Beri tanggapan atau bantuan…"
              value={commentText}
              onChangeText={setCommentText}
              editable={!isSending}
              multiline
              maxLength={500}
              numberOfLines={3}
              style={styles.commentInput}
            />
            <Button
              title="Kirim komentar"
              onPress={() => void sendComment()}
              loading={isSending}
              disabled={isSending || !commentText.trim()}
              fullWidth
            />
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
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
  commentHeader: {
    gap: 2,
    paddingTop: spacing.sm,
  },
  commentTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  hintBest: {
    fontSize: 12,
    color: colors.textMuted,
  },
  comments: {
    gap: spacing.md,
  },
  form: {
    gap: spacing.md,
  },
  commentInput: {
    minHeight: 84,
    textAlignVertical: "top",
    paddingTop: spacing.md,
  },
});

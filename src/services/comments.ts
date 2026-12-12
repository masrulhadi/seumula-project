import { supabase } from "@/lib/supabase";
import type { PostComment } from "@/types/database";

export type CommentAuthor = {
  username: string;
  avatar_url: string | null;
};

export type CommentWithAuthor = PostComment & {
  author: CommentAuthor | null;
};

type RawComment = {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author: CommentAuthor | CommentAuthor[] | null;
};

const COMMENT_SELECT = `
  id,
  post_id,
  user_id,
  content,
  created_at,
  author:profiles!post_comments_user_id_fkey(username, avatar_url)
`;

async function currentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Kamu harus masuk dulu untuk berkomentar.");
  }

  return user.id;
}

function firstAuthor(
  value: CommentAuthor | CommentAuthor[] | null,
): CommentAuthor | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

/** Komentar satu posting, terlama di atas agar percakapan mudah diikuti. */
export async function listComments(
  postId: string,
): Promise<CommentWithAuthor[]> {
  const { data, error } = await supabase
    .from("post_comments")
    .select(COMMENT_SELECT)
    .eq("post_id", postId)
    .order("created_at", { ascending: true })
    .returns<RawComment[]>();

  if (error) {
    throw new Error("Gagal memuat komentar.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    post_id: row.post_id,
    user_id: row.user_id,
    content: row.content,
    created_at: row.created_at,
    author: firstAuthor(row.author),
  }));
}

export async function addComment(
  postId: string,
  content: string,
): Promise<void> {
  const userId = await currentUserId();
  const clean = content.trim();

  if (!clean) {
    throw new Error("Komentar tidak boleh kosong.");
  }

  const { error } = await supabase.from("post_comments").insert({
    post_id: postId,
    user_id: userId,
    content: clean,
  });

  if (error) {
    throw new Error("Gagal mengirim komentar. Coba lagi.");
  }
}

export async function deleteComment(commentId: string): Promise<void> {
  const userId = await currentUserId();

  const { error } = await supabase
    .from("post_comments")
    .delete()
    .eq("id", commentId)
    .eq("user_id", userId);

  if (error) {
    throw new Error("Gagal menghapus komentar.");
  }
}

/**
 * Menandai satu komentar sebagai Jawaban Terbaik. Hanya penulis posting yang
 * boleh (dijaga RLS `posts_update_own`). `null` membatalkan pilihan.
 */
export async function markBestAnswer(
  postId: string,
  commentId: string | null,
): Promise<void> {
  const userId = await currentUserId();

  const { error } = await supabase
    .from("community_posts")
    .update({ best_comment_id: commentId })
    .eq("id", postId)
    .eq("user_id", userId);

  if (error) {
    if (error.code === "23514") {
      throw new Error("Komentar itu bukan bagian dari posting ini.");
    }
    throw new Error("Gagal menandai jawaban terbaik.");
  }
}

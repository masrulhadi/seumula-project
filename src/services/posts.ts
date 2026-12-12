import { supabase } from "@/lib/supabase";
import type { CommunityPost, TableInsert } from "@/types/database";

export type PostLabel = "pamer" | "tanya" | "tips";
export type PostFilter = PostLabel | "semua";

export type PostAuthor = {
  username: string;
  avatar_url: string | null;
};

export type PostPlantTag = {
  id: string;
  nickname: string;
  photo_url: string | null;
};

export type PostWithMeta = {
  id: string;
  user_id: string;
  label: PostLabel;
  content: string;
  image_url: string | null;
  best_comment_id: string | null;
  created_at: string;
  author: PostAuthor | null;
  plant: PostPlantTag | null;
  comment_count: number;
  like_count: number;
  liked_by_me: boolean;
};

export type CreatePostInput = {
  content: string;
  label: PostLabel;
  image_url?: string | null;
  user_plant_id?: string | null;
};

type RawPost = {
  id: string;
  user_id: string;
  label: string;
  content: string;
  image_url: string | null;
  best_comment_id: string | null;
  created_at: string;
  author: PostAuthor | { username: string; avatar_url: string | null }[] | null;
  plant: PostPlantTag | PostPlantTag[] | null;
  comments: { count: number }[] | null;
  likes: { count: number }[] | null;
};

const POST_SELECT = `
  id,
  user_id,
  label,
  content,
  image_url,
  best_comment_id,
  created_at,
  author:profiles!community_posts_user_id_fkey(username, avatar_url),
  comments:post_comments!post_comments_post_id_fkey(count),
  likes:post_likes(count),
  plant:user_plants!community_posts_user_plant_id_fkey(id, nickname, photo_url)
`;

async function currentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Kamu harus masuk dulu untuk melihat komunitas.");
  }

  return user.id;
}

function first<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function mapPost(row: RawPost, likedIds: Set<string>): PostWithMeta {
  return {
    id: row.id,
    user_id: row.user_id,
    label: row.label as PostLabel,
    content: row.content,
    image_url: row.image_url,
    best_comment_id: row.best_comment_id,
    created_at: row.created_at,
    author: first(row.author),
    plant: first(row.plant),
    comment_count: row.comments?.[0]?.count ?? 0,
    like_count: row.likes?.[0]?.count ?? 0,
    liked_by_me: likedIds.has(row.id),
  };
}

async function likedPostIds(
  userId: string,
  postIds: string[],
): Promise<Set<string>> {
  if (postIds.length === 0) {
    return new Set();
  }

  const { data, error } = await supabase
    .from("post_likes")
    .select("post_id")
    .eq("user_id", userId)
    .in("post_id", postIds);

  if (error) {
    return new Set();
  }

  return new Set((data ?? []).map((row) => row.post_id));
}

/**
 * Feed terbaru dengan pagination `range`. `page` mulai dari 0.
 * Jumlah komentar/suka dihitung dari tabel relasi, bukan kolom tersimpan.
 */
export async function listPosts(options?: {
  page?: number;
  limit?: number;
  label?: PostLabel;
}): Promise<PostWithMeta[]> {
  const userId = await currentUserId();
  const limit = options?.limit ?? 20;
  const page = options?.page ?? 0;
  const from = page * limit;

  let request = supabase
    .from("community_posts")
    .select(POST_SELECT)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (options?.label) {
    request = request.eq("label", options.label);
  }

  const { data, error } = await request.returns<RawPost[]>();

  if (error) {
    throw new Error("Gagal memuat feed komunitas.");
  }

  const rows = data ?? [];
  const liked = await likedPostIds(
    userId,
    rows.map((row) => row.id),
  );

  return rows.map((row) => mapPost(row, liked));
}

/** Posting milik satu pengguna untuk profil publik. */
export async function listPostsByUser(
  targetUserId: string,
  limit = 20,
): Promise<PostWithMeta[]> {
  const viewerId = await currentUserId();

  const { data, error } = await supabase
    .from("community_posts")
    .select(POST_SELECT)
    .eq("user_id", targetUserId)
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<RawPost[]>();

  if (error) {
    throw new Error("Gagal memuat posting pengguna.");
  }

  const rows = data ?? [];
  const liked = await likedPostIds(
    viewerId,
    rows.map((row) => row.id),
  );

  return rows.map((row) => mapPost(row, liked));
}

export async function getPost(id: string): Promise<PostWithMeta | null> {
  const userId = await currentUserId();

  const { data, error } = await supabase
    .from("community_posts")
    .select(POST_SELECT)
    .eq("id", id)
    .maybeSingle<RawPost>();

  if (error) {
    throw new Error("Gagal memuat posting.");
  }

  if (!data) {
    return null;
  }

  const liked = await likedPostIds(userId, [data.id]);

  return mapPost(data, liked);
}

export async function createPost(input: CreatePostInput): Promise<string> {
  const userId = await currentUserId();

  const insert: TableInsert<"community_posts"> = {
    user_id: userId,
    label: input.label,
    content: input.content.trim(),
    image_url: input.image_url ?? null,
    user_plant_id: input.user_plant_id ?? null,
  };

  const { data, error } = await supabase
    .from("community_posts")
    .insert(insert)
    .select("id")
    .single();

  if (error) {
    throw new Error("Gagal membuat posting. Coba lagi.");
  }

  return (data as Pick<CommunityPost, "id">).id;
}

export async function deletePost(id: string): Promise<void> {
  const userId = await currentUserId();

  const { error } = await supabase
    .from("community_posts")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    throw new Error("Gagal menghapus posting.");
  }
}

/**
 * Suka / batal suka, lalu mengembalikan jumlah suka terbaru. Satu pengguna
 * hanya punya satu baris suka per posting (primary key gabungan).
 */
export async function toggleLike(
  postId: string,
  liked: boolean,
): Promise<{ liked: boolean; likeCount: number }> {
  const userId = await currentUserId();

  if (liked) {
    const { error } = await supabase
      .from("post_likes")
      .insert({ post_id: postId, user_id: userId });

    if (error && error.code !== "23505") {
      throw new Error("Gagal menyukai posting.");
    }
  } else {
    const { error } = await supabase
      .from("post_likes")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", userId);

    if (error) {
      throw new Error("Gagal membatalkan suka.");
    }
  }

  const { count, error } = await supabase
    .from("post_likes")
    .select("*", { count: "exact", head: true })
    .eq("post_id", postId);

  if (error) {
    throw new Error("Gagal menghitung suka.");
  }

  return { liked, likeCount: count ?? 0 };
}

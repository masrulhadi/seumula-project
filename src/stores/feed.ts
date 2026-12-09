import { create } from "zustand";

import { errorMessage } from "@/lib/errors";
import {
  deletePost,
  listPosts,
  toggleLike as togglePostLike,
  type PostFilter,
  type PostWithMeta,
} from "@/services/posts";

const PAGE_SIZE = 20;

type FeedState = {
  posts: PostWithMeta[];
  label: PostFilter;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  page: number;
  likingId: string | null;
  load: () => Promise<void>;
  loadMore: () => Promise<void>;
  setLabel: (label: PostFilter) => Promise<void>;
  removePost: (id: string) => Promise<void>;
  toggleLike: (id: string) => Promise<void>;
};

export const useFeedStore = create<FeedState>((set, get) => ({
  posts: [],
  label: "semua",
  isLoading: true,
  isLoadingMore: false,
  error: null,
  hasMore: true,
  page: 0,
  likingId: null,

  load: async () => {
    const { label } = get();
    set({ isLoading: true, error: null });

    try {
      const posts = await listPosts({
        page: 0,
        limit: PAGE_SIZE,
        label: label === "semua" ? undefined : label,
      });
      set({
        posts,
        page: 0,
        hasMore: posts.length === PAGE_SIZE,
      });
    } catch (error) {
      set({ error: errorMessage(error, "Gagal memuat feed komunitas.") });
    } finally {
      set({ isLoading: false });
    }
  },

  loadMore: async () => {
    const { hasMore, isLoading, isLoadingMore, page, label, posts } = get();

    if (!hasMore || isLoading || isLoadingMore) {
      return;
    }

    set({ isLoadingMore: true, error: null });

    try {
      const next = await listPosts({
        page: page + 1,
        limit: PAGE_SIZE,
        label: label === "semua" ? undefined : label,
      });

      const seen = new Set(posts.map((post) => post.id));
      const fresh = next.filter((post) => !seen.has(post.id));

      set({
        posts: [...posts, ...fresh],
        page: page + 1,
        hasMore: next.length === PAGE_SIZE,
      });
    } catch (error) {
      set({ error: errorMessage(error, "Gagal memuat posting berikutnya.") });
    } finally {
      set({ isLoadingMore: false });
    }
  },

  setLabel: async (label) => {
    if (get().label === label) {
      return;
    }

    set({ label, posts: [], page: 0, hasMore: true });
    await get().load();
  },

  removePost: async (id) => {
    try {
      await deletePost(id);
      set((state) => ({
        posts: state.posts.filter((post) => post.id !== id),
      }));
    } catch (error) {
      set({ error: errorMessage(error, "Gagal menghapus posting.") });
    }
  },

  toggleLike: async (id) => {
    const target = get().posts.find((post) => post.id === id);

    if (!target || get().likingId) {
      return;
    }

    const nextLiked = !target.liked_by_me;
    const optimisticCount = target.like_count + (nextLiked ? 1 : -1);

    const apply = (liked: boolean, count: number) => {
      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === id
            ? {
                ...post,
                liked_by_me: liked,
                like_count: Math.max(0, count),
              }
            : post,
        ),
      }));
    };

    set({ likingId: id, error: null });
    apply(nextLiked, optimisticCount);

    try {
      const result = await togglePostLike(id, nextLiked);
      apply(result.liked, result.likeCount);
    } catch (error) {
      apply(target.liked_by_me, target.like_count);
      set({ error: errorMessage(error, "Gagal memperbarui suka.") });
    } finally {
      set({ likingId: null });
    }
  },
}));

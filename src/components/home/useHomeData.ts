import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { errorMessage } from "@/lib/errors";
import { listTasks, markTaskDone, taskStatus } from "@/services/care";
import { listCatalog } from "@/services/catalog";
import { listMyPlants } from "@/services/plants";
import { listPosts } from "@/services/posts";
import { getMyProfile } from "@/services/profiles";
import { useAuthStore } from "@/stores/auth";

export type HomeResource<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  reload: () => Promise<void>;
};

// Each section can load/retry independently; a failed feed must not hide care tasks.
function useHomeResource<T>(loader: () => Promise<T>) {
  const userId = useAuthStore((state) => state.session?.user.id);
  const [state, setState] = useState<{
    owner: string | undefined;
    data: T | null;
    isLoading: boolean;
    error: string | null;
  }>({
    owner: userId, data: null, isLoading: true, error: null,
  });
  const requestId = useRef(0);
  const reload = useCallback(async () => {
    if (!userId) return;
    const request = ++requestId.current;
    setState((previous) => ({ owner: userId, data: previous.owner === userId ? previous.data : null, isLoading: true, error: null }));
    try {
      const data = await loader();
      if (requestId.current === request) setState({ owner: userId, data, isLoading: false, error: null });
    } catch (error) {
      if (requestId.current === request) setState((previous) => ({ ...previous, isLoading: false, error: errorMessage(error, "Data belum bisa dimuat. Coba lagi.") }));
    }
  }, [loader, userId]);

  useFocusEffect(useCallback(() => {
    void reload();
    return () => { requestId.current += 1; };
  }, [reload]));

  const updateData = useCallback((update: (previous: T) => T) => {
    setState((previous) => previous.owner === userId && previous.data !== null
      ? { ...previous, data: update(previous.data) }
      : previous);
  }, [userId]);

  // Never render the previous account's data, including while the next request starts.
  return state.owner === userId ? { ...state, reload, updateData } : { data: null, isLoading: true, error: null, reload, updateData };
}

const latestPosts = () => listPosts({ limit: 3 });

export function useHomeData() {
  const userId = useAuthStore((state) => state.session?.user.id);
  const profile = useHomeResource(getMyProfile);
  const plants = useHomeResource(listMyPlants);
  const tasks = useHomeResource(listTasks);
  const catalog = useHomeResource(listCatalog);
  const posts = useHomeResource(latestPosts);
  const [action, setAction] = useState<{
    owner?: string;
    completingId: string | null;
    error: string | null;
    success: string | null;
  }>({ completingId: null, error: null, success: null });
  const generation = useRef(0);
  const busy = useRef(false);

  useFocusEffect(useCallback(() => {
    setAction({ owner: userId, completingId: null, error: null, success: null });
    busy.current = false;
    return () => { generation.current += 1; };
  }, [userId]));

  const reloadTasks = tasks.reload;
  const updateTasks = tasks.updateData;
  const complete = useCallback(async (id: string, plantName: string) => {
    if (busy.current) return;
    busy.current = true;
    const current = generation.current;
    setAction({ owner: userId, completingId: id, error: null, success: null });
    try {
      const schedule = await markTaskDone(id);
      if (generation.current !== current) return;
      // Keep the successful schedule locally if a subsequent refresh loses connection.
      updateTasks((previous) => previous.map((task) => task.schedule.id === id
        ? { ...task, schedule, ...taskStatus(schedule.next_due_date) }
        : task).sort((a, b) => a.schedule.next_due_date.localeCompare(b.schedule.next_due_date)));
      await reloadTasks();
      if (generation.current === current) setAction({ owner: userId, completingId: null, error: null, success: `Perawatan ${plantName} tercatat. Jadwal berikutnya sudah diperbarui.` });
    } catch (error) {
      if (generation.current === current) {
        setAction({ owner: userId, completingId: null, error: errorMessage(error, "Perawatan belum berhasil dicatat. Coba lagi."), success: null });
        // The existing service can fail after updating a schedule; reconcile visible data.
        await reloadTasks();
      }
    } finally {
      if (generation.current === current) busy.current = false;
    }
  }, [reloadTasks, updateTasks, userId]);

  const refresh = () => Promise.all([profile.reload(), plants.reload(), tasks.reload(), catalog.reload(), posts.reload()]);
  return {
    profile, plants, tasks, catalog, posts, complete, refresh,
    action: action.owner === userId ? action : { completingId: null, error: null, success: null },
  };
}

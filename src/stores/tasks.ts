import { create } from "zustand";

import { errorMessage } from "@/lib/errors";
import { listTasks, markTaskDone, type CareTask } from "@/services/care";

type TasksState = {
  tasks: CareTask[];
  isLoading: boolean;
  error: string | null;
  completingId: string | null;
  load: () => Promise<void>;
  complete: (scheduleId: string) => Promise<void>;
};

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: [],
  isLoading: true,
  error: null,
  completingId: null,

  load: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await listTasks();
      set({ tasks });
    } catch (error) {
      set({ error: errorMessage(error, "Gagal memuat tugas perawatan.") });
    } finally {
      set({ isLoading: false });
    }
  },

  complete: async (scheduleId) => {
    if (get().completingId) {
      return;
    }

    set({ completingId: scheduleId, error: null });

    try {
      await markTaskDone(scheduleId);
      const tasks = await listTasks();
      set({ tasks });
    } catch (error) {
      set({ error: errorMessage(error, "Gagal menandai tugas selesai.") });
    } finally {
      set({ completingId: null });
    }
  },
}));

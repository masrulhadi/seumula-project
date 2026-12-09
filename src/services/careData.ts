import { supabase } from "@/lib/supabase";
import type { CareSchedule, UserPlant } from "@/types/database";

export type PlantSummary = Pick<UserPlant, "id" | "nickname" | "photo_url">;

export type ScheduleWithPlant = {
  schedule: CareSchedule;
  plant: PlantSummary;
};

type PlantWithSchedules = PlantSummary & {
  care_schedules: CareSchedule[];
};

export async function currentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Kamu harus masuk dulu untuk mengelola perawatan.");
  }

  return user.id;
}

/**
 * Jadwal perawatan milik pengguna, lengkap dengan ringkasan tanamannya.
 * Dipakai bersama oleh `services/care.ts` dan `services/notifications.ts`
 * supaya tidak ada impor melingkar.
 */
export async function fetchSchedules(options?: {
  activeOnly?: boolean;
  plantId?: string;
}): Promise<ScheduleWithPlant[]> {
  const userId = await currentUserId();

  let request = supabase
    .from("user_plants")
    .select("id, nickname, photo_url, care_schedules(*)")
    .eq("user_id", userId);

  if (options?.plantId) {
    request = request.eq("id", options.plantId);
  }

  const { data, error } = await request.returns<PlantWithSchedules[]>();

  if (error) {
    throw new Error("Gagal memuat jadwal perawatan.");
  }

  const rows = (data ?? []).flatMap((plant) =>
    (plant.care_schedules ?? []).map((schedule) => ({
      schedule,
      plant: {
        id: plant.id,
        nickname: plant.nickname,
        photo_url: plant.photo_url,
      },
    })),
  );

  return rows
    .filter(({ schedule }) => !options?.activeOnly || schedule.is_active)
    .sort((a, b) => {
      if (a.schedule.next_due_date === b.schedule.next_due_date) {
        return a.schedule.task_type.localeCompare(b.schedule.task_type);
      }
      return a.schedule.next_due_date.localeCompare(b.schedule.next_due_date);
    });
}

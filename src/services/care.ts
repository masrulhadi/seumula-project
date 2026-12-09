import { addDays, daysBetween, toDateOnly } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import {
  fetchSchedules,
  type ScheduleWithPlant,
} from "@/services/careData";
import { syncNotifications } from "@/services/notifications";
import type {
  CareLog,
  CareSchedule,
  TableUpdate,
} from "@/types/database";

export type TaskStatus = "overdue" | "today" | "upcoming";

export type CareTask = ScheduleWithPlant & {
  status: TaskStatus;
  daysUntil: number;
};

export type UpdateScheduleInput = {
  intervalDays?: number;
  isActive?: boolean;
};

const DEFAULT_WATER_DAYS = 7;
const DEFAULT_FERTILIZE_DAYS = 30;

export function taskStatus(nextDueDate: string, today = new Date()): {
  status: TaskStatus;
  daysUntil: number;
} {
  const [year, month, day] = nextDueDate.split("-").map(Number);
  const due = new Date(year, (month ?? 1) - 1, day ?? 1);
  const daysUntil = daysBetween(today, due);

  if (daysUntil < 0) {
    return { status: "overdue", daysUntil };
  }

  if (daysUntil === 0) {
    return { status: "today", daysUntil };
  }

  return { status: "upcoming", daysUntil };
}

async function safeSyncNotifications(): Promise<void> {
  try {
    await syncNotifications();
  } catch {
    // Notifikasi tidak boleh menggagalkan aksi utama (simpan/selesai tanaman).
  }
}

/**
 * Membuat jadwal `water` dan `fertilize` untuk tanaman baru. Interval diambil
 * dari katalog bila ada; jika tidak, 7 hari (siram) dan 30 hari (pupuk).
 */
export async function createDefaultSchedules(
  userPlantId: string,
  catalogId: string | null,
): Promise<void> {
  let waterDays = DEFAULT_WATER_DAYS;
  let fertilizeDays = DEFAULT_FERTILIZE_DAYS;

  if (catalogId) {
    const { data: catalog } = await supabase
      .from("plant_catalog")
      .select("water_frequency_days, fertilizer_frequency_days")
      .eq("id", catalogId)
      .maybeSingle();

    if (catalog) {
      waterDays = catalog.water_frequency_days || DEFAULT_WATER_DAYS;
      fertilizeDays =
        catalog.fertilizer_frequency_days || DEFAULT_FERTILIZE_DAYS;
    }
  }

  const today = new Date();
  const rows = [
    {
      user_plant_id: userPlantId,
      task_type: "water",
      interval_days: waterDays,
      next_due_date: toDateOnly(addDays(today, waterDays)),
    },
    {
      user_plant_id: userPlantId,
      task_type: "fertilize",
      interval_days: fertilizeDays,
      next_due_date: toDateOnly(addDays(today, fertilizeDays)),
    },
  ];

  const { error } = await supabase
    .from("care_schedules")
    .upsert(rows, {
      onConflict: "user_plant_id,task_type",
      ignoreDuplicates: true,
    });

  if (error) {
    throw new Error("Gagal membuat jadwal perawatan.");
  }

  await safeSyncNotifications();
}

/** Semua tugas aktif milik pengguna, terurut dari yang paling mendesak. */
export async function listTasks(): Promise<CareTask[]> {
  const today = new Date();
  const rows = await fetchSchedules({ activeOnly: true });

  return rows.map((row) => ({
    ...row,
    ...taskStatus(row.schedule.next_due_date, today),
  }));
}

/** Semua jadwal satu tanaman, termasuk yang nonaktif (untuk pengaturan). */
export async function listPlantSchedules(
  plantId: string,
): Promise<CareSchedule[]> {
  const order: Record<string, number> = {
    water: 0,
    fertilize: 1,
    mist: 2,
    repot: 3,
  };

  const rows = await fetchSchedules({ plantId });

  return rows
    .map((row) => row.schedule)
    .sort((a, b) => (order[a.task_type] ?? 9) - (order[b.task_type] ?? 9));
}

/** Riwayat perawatan satu tanaman untuk jurnal (dipakai Fitur 5). */
export async function listPlantLogs(
  plantId: string,
  limit = 50,
): Promise<CareLog[]> {
  const { data, error } = await supabase
    .from("care_logs")
    .select("*")
    .eq("user_plant_id", plantId)
    .order("logged_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error("Gagal memuat riwayat perawatan.");
  }

  return data ?? [];
}

/**
 * Menandai tugas selesai: jadwal berikutnya digeser `interval_days` dari hari
 * ini dan satu baris `care_logs` dibuat. Notifikasi dijadwal ulang.
 */
export async function markTaskDone(
  scheduleId: string,
): Promise<CareSchedule> {
  const { data: schedule, error } = await supabase
    .from("care_schedules")
    .select("*")
    .eq("id", scheduleId)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat jadwal perawatan.");
  }

  if (!schedule) {
    throw new Error("Jadwal perawatan tidak ditemukan.");
  }

  const nextDueDate = toDateOnly(addDays(new Date(), schedule.interval_days));

  const { data: updated, error: updateError } = await supabase
    .from("care_schedules")
    .update({ next_due_date: nextDueDate })
    .eq("id", scheduleId)
    .select()
    .single();

  if (updateError) {
    throw new Error("Gagal memperbarui jadwal perawatan.");
  }

  const { error: logError } = await supabase.from("care_logs").insert({
    user_plant_id: schedule.user_plant_id,
    action_type: schedule.task_type,
  });

  if (logError) {
    throw new Error("Gagal mencatat riwayat perawatan.");
  }

  await safeSyncNotifications();

  return updated;
}

/**
 * Mengubah interval dan/atau status aktif satu jadwal. Bila interval berubah,
 * jatuh tempo berikutnya dihitung dari perawatan terakhir (atau hari ini).
 */
export async function updateSchedule(
  scheduleId: string,
  input: UpdateScheduleInput,
): Promise<CareSchedule> {
  const { data: schedule, error } = await supabase
    .from("care_schedules")
    .select("*")
    .eq("id", scheduleId)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat jadwal perawatan.");
  }

  if (!schedule) {
    throw new Error("Jadwal perawatan tidak ditemukan.");
  }

  const patch: TableUpdate<"care_schedules"> = {};

  if (
    input.intervalDays !== undefined &&
    input.intervalDays !== schedule.interval_days
  ) {
    patch.interval_days = input.intervalDays;

    const { data: lastLog } = await supabase
      .from("care_logs")
      .select("logged_at")
      .eq("user_plant_id", schedule.user_plant_id)
      .eq("action_type", schedule.task_type)
      .order("logged_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const base = lastLog ? new Date(lastLog.logged_at) : new Date();
    patch.next_due_date = toDateOnly(addDays(base, input.intervalDays));
  }

  if (input.isActive !== undefined) {
    patch.is_active = input.isActive;
  }

  if (Object.keys(patch).length === 0) {
    return schedule;
  }

  const { data: updated, error: updateError } = await supabase
    .from("care_schedules")
    .update(patch)
    .eq("id", scheduleId)
    .select()
    .single();

  if (updateError) {
    throw new Error("Gagal menyimpan jadwal perawatan.");
  }

  await safeSyncNotifications();

  return updated;
}

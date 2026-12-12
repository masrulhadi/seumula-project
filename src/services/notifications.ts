import { Platform } from "react-native";

import { daysBetween } from "@/lib/format";
import { TASK_TYPE_LABELS } from "@/lib/labels";
import { fetchSchedules } from "@/services/careData";

const CHANNEL_ID = "care-reminders";
const NOTIFY_HOUR = 8;
const WINDOW_DAYS = 7;
const MAX_NOTIFICATIONS = 60;

type NotificationsModule = typeof import("expo-notifications");

function loadNotifications(): Promise<NotificationsModule> {
  return import("expo-notifications");
}

function isOurNotification(request: {
  content: { data?: Record<string, unknown> | null };
}): boolean {
  return Boolean(request.content.data?.seumula);
}

function dueDateAtEight(dueDate: string): Date | null {
  const [year, month, day] = dueDate.split("-").map(Number);
  const trigger = new Date(
    year,
    (month ?? 1) - 1,
    day ?? 1,
    NOTIFY_HOUR,
    0,
    0,
    0,
  );

  if (Number.isNaN(trigger.getTime())) {
    return null;
  }

  return trigger;
}

/**
 * Status izin notifikasi saat ini, tanpa memicu dialog permintaan.
 * `null` di web atau bila modul native tidak tersedia.
 */
export async function getReminderPermission(): Promise<
  "granted" | "denied" | "undetermined" | null
> {
  if (Platform.OS === "web") {
    return null;
  }

  const notifications = await loadNotifications();
  const current = await notifications.getPermissionsAsync();

  if (
    current.granted ||
    current.ios?.status === notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return "granted";
  }

  return current.canAskAgain ? "undetermined" : "denied";
}

async function ensurePermission(
  notifications: NotificationsModule,
): Promise<boolean> {  const current = await notifications.getPermissionsAsync();

  if (
    current.granted ||
    current.ios?.status === notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return true;
  }

  if (!current.canAskAgain) {
    return false;
  }

  const requested = await notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowSound: true,
      allowBadge: false,
    },
  });

  return (
    requested.granted ||
    requested.ios?.status === notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

async function ensureChannel(
  notifications: NotificationsModule,
): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  await notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Pengingat perawatan",
    description: "Pengingat menyiram dan memupuk tanaman.",
    importance: notifications.AndroidImportance.DEFAULT,
  });
}

/**
 * Menjadwal ulang notifikasi lokal untuk tugas yang jatuh tempo dalam 7 hari
 * ke depan, pukul 08.00 waktu perangkat. Aman dipanggil di web (no-op) dan
 * saat izin ditolak (tidak melempar error).
 */
export async function syncNotifications(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const notifications = await loadNotifications();

  notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  const granted = await ensurePermission(notifications);

  if (!granted) {
    return;
  }

  await ensureChannel(notifications);

  const tasks = await fetchSchedules({ activeOnly: true });
  const now = new Date();

  const plans = tasks
    .map(({ schedule, plant }) => {
      const [year, month, day] = schedule.next_due_date.split("-").map(Number);
      const due = new Date(year, (month ?? 1) - 1, day ?? 1);
      const daysUntil = daysBetween(now, due);
      const trigger = dueDateAtEight(schedule.next_due_date);

      return { schedule, plant, daysUntil, trigger };
    })
    .filter(
      (plan) =>
        plan.trigger !== null &&
        plan.daysUntil >= 0 &&
        plan.daysUntil <= WINDOW_DAYS &&
        plan.trigger.getTime() > Date.now(),
    )
    .slice(0, MAX_NOTIFICATIONS);

  const scheduled = await notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter(isOurNotification)
      .map((request) =>
        notifications.cancelScheduledNotificationAsync(request.identifier),
      ),
  );

  await Promise.all(
    plans.map(({ schedule, plant, trigger }) =>
      notifications.scheduleNotificationAsync({
        content: {
          title: `Waktunya ${TASK_TYPE_LABELS[schedule.task_type] ?? "merawat"} ${plant.nickname}`,
          body: "Buka Seumula untuk menandai tugas ini selesai.",
          data: {
            seumula: true,
            scheduleId: schedule.id,
            userPlantId: plant.id,
          },
        },
        trigger: {
          type: notifications.SchedulableTriggerInputTypes.DATE,
          date: trigger as Date,
          channelId: CHANNEL_ID,
        },
      }),
    ),
  );
}

/** Membatalkan semua notifikasi terjadwal milik satu tanaman. */
export async function cancelPlantNotifications(
  userPlantId: string,
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const notifications = await loadNotifications();
  const scheduled = await notifications.getAllScheduledNotificationsAsync();

  await Promise.all(
    scheduled
      .filter(
        (request) => request.content.data?.userPlantId === userPlantId,
      )
      .map((request) =>
        notifications.cancelScheduledNotificationAsync(request.identifier),
      ),
  );
}

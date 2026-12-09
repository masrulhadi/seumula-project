import { supabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/upload";
import { listPlantLogs } from "@/services/care";
import type { CareLog } from "@/types/database";

/** Timeline jurnal tanaman (log tugas selesai + foto progres + catatan). */
export function listLogs(plantId: string, limit = 50): Promise<CareLog[]> {
  return listPlantLogs(plantId, limit);
}

/** Unggah foto progres ke Storage lalu catat di `care_logs`. */
export async function addProgressPhoto(
  plantId: string,
  uri: string,
  notes?: string,
): Promise<CareLog> {
  const photoUrl = await uploadImage("plant-photos", uri);

  const { data, error } = await supabase
    .from("care_logs")
    .insert({
      user_plant_id: plantId,
      action_type: "progress_photo",
      photo_url: photoUrl,
      notes: notes?.trim() || null,
    })
    .select()
    .single();

  if (error) {
    throw new Error("Gagal menyimpan foto progres.");
  }

  return data;
}

export async function deleteLog(logId: string): Promise<void> {
  const { error } = await supabase
    .from("care_logs")
    .delete()
    .eq("id", logId);

  if (error) {
    throw new Error("Gagal menghapus catatan jurnal.");
  }
}

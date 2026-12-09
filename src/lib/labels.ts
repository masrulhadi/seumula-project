/** Label Bahasa Indonesia untuk nilai tetap di `supabase/schema.sql`. */

export const LIGHT_LABELS: Record<string, string> = {
  rendah: "Cahaya rendah",
  sedang: "Cahaya sedang",
  terang: "Cahaya terang",
};

export const HUMIDITY_LABELS: Record<string, string> = {
  rendah: "Kelembapan rendah",
  sedang: "Kelembapan sedang",
  tinggi: "Kelembapan tinggi",
};

export const LOCATION_LABELS: Record<string, string> = {
  terang: "Terang",
  teduh: "Teduh",
};

export const TASK_TYPE_LABELS: Record<string, string> = {
  water: "Siram",
  fertilize: "Pupuk",
  mist: "Semprot",
  repot: "Repot",
};

export const ACTION_TYPE_LABELS: Record<string, string> = {
  water: "Disiram",
  fertilize: "Dipupuk",
  mist: "Disemprot",
  repot: "Di-repot",
  progress_photo: "Foto progres",
  note: "Catatan",
};

export const POST_LABEL_LABELS: Record<string, string> = {
  pamer: "Pamer",
  tanya: "Tanya",
  tips: "Tips",
};

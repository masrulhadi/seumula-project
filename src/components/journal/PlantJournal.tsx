import { EmptyState } from "@/components/ui/EmptyState";

type PlantJournalProps = {
  plantId: string;
};

/**
 * STUB FONDASI (pemilik: Anggota 5).
 *
 * Isi dengan timeline `care_logs` dan unggah foto progres di branch
 * `feat/comments-profile-journal`. Jangan ubah nama prop `plantId` karena
 * layar detail tanaman (Anggota 1) menyematkan komponen ini.
 */
export function PlantJournal({ plantId }: PlantJournalProps) {
  return (
    <EmptyState
      icon="book-outline"
      title="Jurnal tanaman"
      description={`Riwayat perawatan tanaman ${plantId.slice(0, 8)}… akan tampil di sini.`}
    />
  );
}

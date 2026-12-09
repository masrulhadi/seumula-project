import { FeaturePlaceholder } from "@/components/ui";

export default function CommunityScreen() {
  return (
    <FeaturePlaceholder
      icon="people-outline"
      title="Komunitas"
      description="Pamer koleksi, ajukan pertanyaan, atau bagikan tips dengan sesama pencinta tanaman hias."
      owner="Anggota 3"
      points={[
        "Feed foto dan cerita terbaru dengan label Pamer, Tanya, dan Tips.",
        "Suka, komentar, dan tandai Jawaban Terbaik pada posting bertanya.",
        "Halaman posting baru dengan unggah foto dan tautan tanaman.",
      ]}
    />
  );
}

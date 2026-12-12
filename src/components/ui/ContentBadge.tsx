import { Badge, type BadgeTone } from "./Badge";
import type { IconName } from "./theme";

export type ContentBadgeType = "post" | "story" | "question" | "encyclopedia";

type ContentMeta = {
  label: string;
  tone: BadgeTone;
  icon: IconName;
};

const META: Record<ContentBadgeType, ContentMeta> = {
  post: {
    label: "Postingan",
    tone: "primary",
    icon: "chatbubble-ellipses-outline",
  },
  story: {
    label: "Cerita",
    tone: "warning",
    icon: "book-outline",
  },
  question: {
    label: "Pertanyaan",
    tone: "neutral",
    icon: "help-circle-outline",
  },
  encyclopedia: {
    label: "Ensiklopedia",
    tone: "neutral",
    icon: "leaf-outline",
  },
};

/**
 * Penanda visual jenis konten. Dipakai feed dan profil publik agar pengguna
 * bisa membedakan Postingan, Cerita, Pertanyaan, dan Ensiklopedia.
 */
export function ContentBadge({ type }: { type: ContentBadgeType }) {
  const meta = META[type];

  return <Badge label={meta.label} tone={meta.tone} icon={meta.icon} />;
}

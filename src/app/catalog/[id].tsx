import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { CatalogArtwork } from "@/components/catalog/CatalogArtwork";
import { CatalogCard } from "@/components/catalog/CatalogCard";
import {
  Button,
  Card,
  ErrorView,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
  type IconName,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { getCatalogItem, listCatalog } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

type CareStat = {
  icon: IconName;
  label: string;
  value: string;
};

const LIGHT_SHORT: Record<string, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  terang: "Terang",
};

const LIGHT_ICONS: Record<string, IconName> = {
  rendah: "moon-outline",
  sedang: "partly-sunny-outline",
  terang: "sunny-outline",
};

const HUMIDITY_SHORT: Record<string, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
};

const GENERAL_TIPS = [
  "Gunakan pot berlubang dan media yang cepat mengalirkan air agar akar tidak busuk.",
  "Siram pagi hari supaya daun sempat kering sebelum malam.",
  "Bersihkan debu di daun secara berkala agar fotosintesis tetap optimal.",
];

type SectionHeaderProps = {
  icon: IconName;
  title: string;
};

function SectionHeader({ icon, title }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={15} color={colors.primary} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

type InfoRowProps = {
  icon: IconName;
  label: string;
  value: string;
};

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={15} color={colors.accent} />
      </View>
      <View style={styles.infoBody}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

function ChecklistItem({ text }: { text: string }) {
  return (
    <View style={styles.checkRow}>
      <View style={styles.checkIcon}>
        <Ionicons name="checkmark" size={12} color={colors.white} />
      </View>
      <Text style={styles.checkText}>{text}</Text>
    </View>
  );
}

export default function CatalogDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const catalogId = typeof params.id === "string" ? params.id : undefined;

  const [item, setItem] = useState<PlantCatalog | null>(null);
  const [related, setRelated] = useState<PlantCatalog[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(catalogId));
  const [error, setError] = useState<string | null>(
    catalogId ? null : "Tanaman katalog tidak ditemukan.",
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!catalogId) {
      return;
    }

    let active = true;

    getCatalogItem(catalogId)
      .then((data) => {
        if (active) {
          setItem(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat detail katalog."));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [catalogId, reloadKey]);

  useEffect(() => {
    if (!item) {
      return;
    }

    let active = true;

    listCatalog()
      .then((all) => {
        if (!active) {
          return;
        }

        const pool = all.filter((plant) => plant.id !== item.id);
        const sameFamily = item.family
          ? pool.filter((plant) => plant.family === item.family)
          : [];
        const sameFamilyIds = new Set(sameFamily.map((plant) => plant.id));
        const sameLight = pool.filter(
          (plant) =>
            plant.light_requirement === item.light_requirement &&
            !sameFamilyIds.has(plant.id),
        );

        setRelated([...sameFamily, ...sameLight].slice(0, 6));
      })
      .catch(() => {
        if (active) {
          setRelated([]);
        }
      });

    return () => {
      active = false;
    };
  }, [item]);

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const stats: CareStat[] = item
    ? [
        {
          icon: "water-outline",
          label: "Siram",
          value: `${item.water_frequency_days} hari sekali`,
        },
        {
          icon: "nutrition-outline",
          label: "Pupuk",
          value: `${item.fertilizer_frequency_days} hari sekali`,
        },
        {
          icon: item.light_requirement
            ? LIGHT_ICONS[item.light_requirement] ?? "sunny-outline"
            : "sunny-outline",
          label: "Cahaya",
          value: item.light_requirement
            ? LIGHT_SHORT[item.light_requirement] ?? item.light_requirement
            : "—",
        },
        {
          icon: "thermometer-outline",
          label: "Kelembapan",
          value: item.humidity_level
            ? HUMIDITY_SHORT[item.humidity_level] ?? item.humidity_level
            : "—",
        },
      ]
    : [];

  const lightText = item?.light_requirement
    ? LIGHT_SHORT[item.light_requirement] ?? item.light_requirement
    : "cukup";
  const humidityText = item?.humidity_level
    ? HUMIDITY_SHORT[item.humidity_level] ?? item.humidity_level
    : "sedang";

  const routine = item
    ? [
        `Siram sekitar setiap ${item.water_frequency_days} hari; cek dulu kelembapan media sebelum menyiram.`,
        `Beri pupuk setiap ${item.fertilizer_frequency_days} hari pada masa pertumbuhan.`,
        `Tempatkan di area dengan cahaya ${lightText.toLowerCase()}.`,
        `Jaga kelembapan udara pada tingkat ${humidityText.toLowerCase()}.`,
      ]
    : [];

  const metaLine = item
    ? [item.family, item.origin].filter(Boolean).join(" · ")
    : "";

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title={item?.common_name ?? "Detail Katalog"}
        subtitle={item?.scientific_name ?? undefined}
        backTo="/encyclopedia"
      />

      {isLoading ? (
        <LoadingView message="Memuat detail katalog…" />
      ) : error && !item ? (
        <ErrorView
          message={error}
          onRetry={catalogId ? retry : () => router.replace("/encyclopedia")}
        />
      ) : item ? (
        <View style={styles.content}>
          <View style={styles.hero}>
            <CatalogArtwork
              item={item}
              style={styles.heroArt}
              iconSize={64}
              showLightBadge={false}
            />

            <View style={styles.referencePill}>
              <Ionicons name="book" size={11} color={colors.primary} />
              <Text style={styles.referenceText}>Referensi</Text>
            </View>

            <View
              style={[
                styles.petPill,
                item.pet_safe ? styles.petPillSafe : styles.petPillWarning,
              ]}
            >
              <Ionicons
                name={item.pet_safe ? "paw" : "warning"}
                size={13}
                color={item.pet_safe ? colors.primary : colors.warning}
              />
              <Text
                style={[
                  styles.petPillText,
                  {
                    color: item.pet_safe ? colors.primary : colors.warning,
                  },
                ]}
              >
                {item.pet_safe ? "Aman untuk hewan" : "Jauhkan dari hewan"}
              </Text>
            </View>
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.name}>{item.common_name}</Text>
            {item.scientific_name ? (
              <Text style={styles.scientific}>{item.scientific_name}</Text>
            ) : null}
            {metaLine ? <Text style={styles.metaLine}>{metaLine}</Text> : null}
          </View>

          <View style={styles.blockHeader}>
            <Text style={styles.blockTitle}>Perawatan sekilas</Text>
          </View>

          <View style={styles.statGrid}>
            {stats.map((stat) => (
              <Card key={stat.label} tone="muted" style={styles.statCard}>
                <Ionicons name={stat.icon} size={19} color={colors.primary} />
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
              </Card>
            ))}
          </View>

          {routine.length > 0 ? (
            <Card style={styles.card}>
              <SectionHeader
                icon="calendar-outline"
                title="Rutinitas yang disarankan"
              />
              <View style={styles.checkList}>
                {routine.map((text) => (
                  <ChecklistItem key={text} text={text} />
                ))}
              </View>
            </Card>
          ) : null}

          {item.description ? (
            <Card style={styles.card}>
              <SectionHeader
                icon="information-circle-outline"
                title="Tentang tanaman"
              />
              <Text style={styles.paragraph}>{item.description}</Text>
            </Card>
          ) : item.family || item.origin ? (
            <Card style={styles.card}>
              <SectionHeader
                icon="information-circle-outline"
                title="Tentang tanaman"
              />
              {item.family ? (
                <InfoRow
                  icon="leaf-outline"
                  label="Famili"
                  value={item.family}
                />
              ) : null}
              {item.origin ? (
                <InfoRow
                  icon="globe-outline"
                  label="Asal"
                  value={item.origin}
                />
              ) : null}
            </Card>
          ) : null}

          {item.care_guide ? (
            <Card style={styles.card}>
              <SectionHeader icon="leaf-outline" title="Panduan perawatan" />
              <Text style={styles.paragraph}>{item.care_guide}</Text>
            </Card>
          ) : null}

          {item.soil_mix || item.propagation ? (
            <Card style={styles.card}>
              <SectionHeader
                icon="flower-outline"
                title="Menanam & memperbanyak"
              />
              {item.soil_mix ? (
                <InfoRow
                  icon="layers-outline"
                  label="Media tanam"
                  value={item.soil_mix}
                />
              ) : null}
              {item.propagation ? (
                <InfoRow
                  icon="git-branch-outline"
                  label="Perbanyakan"
                  value={item.propagation}
                />
              ) : null}
            </Card>
          ) : null}

          {item.common_issues ? (
            <Card style={[styles.card, styles.issueCard]}>
              <SectionHeader icon="bug-outline" title="Masalah umum" />
              <Text style={styles.issueText}>{item.common_issues}</Text>
              <Text style={styles.issueHint}>
                Periksa rutin daun bagian bawah dan permukaan media agar masalah
                cepat terdeteksi.
              </Text>
            </Card>
          ) : null}

          <Card style={styles.card}>
            <SectionHeader
              icon={item.pet_safe ? "paw-outline" : "warning-outline"}
              title="Keamanan hewan peliharaan"
            />
            <Text style={styles.paragraph}>
              {item.pet_safe
                ? "Terdaftar non-toksin untuk kucing dan anjing menurut ASPCA. Tetap batasi agar tidak dimakan dalam jumlah banyak."
                : "Termasuk tanaman yang perlu dijauhkan dari kucing dan anjing. Bila hewan terlanjur mengunyah, hubungi dokter hewan."}
            </Text>
            <Text style={styles.sourceText}>
              Panduan bersifat umum, bukan diagnosis. Sumber: ASPCA Toxic and
              Non-Toxic Plants.
            </Text>
          </Card>

          <Card style={styles.card}>
            <SectionHeader icon="bulb-outline" title="Tips umum" />
            <View style={styles.checkList}>
              {GENERAL_TIPS.map((text) => (
                <ChecklistItem key={text} text={text} />
              ))}
            </View>
          </Card>

          {related.length > 0 ? (
            <View style={styles.related}>
              <View style={styles.relatedHeader}>
                <Text style={styles.relatedTitle}>Tanaman serupa</Text>
                <Text style={styles.relatedSubtitle}>
                  Famili atau kebutuhan cahaya yang mirip
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedContent}
              >
                {related.map((plant) => (
                  <View key={plant.id} style={styles.relatedItem}>
                    <CatalogCard
                      item={plant}
                      onPress={() => router.push(`/catalog/${plant.id}`)}
                      style={styles.relatedCard}
                    />
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.cta}>
            <Button
              title="Tambahkan ke Kebun Saya"
              onPress={() => router.push(`/plant/new?catalog_id=${item.id}`)}
              fullWidth
            />
            <Text style={styles.ctaHint}>
              Kamu akan mengisi nama panggilan, lokasi, dan foto di langkah
              berikutnya.
            </Text>
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  hero: {
    overflow: "hidden",
    borderRadius: radius.xl,
  },
  heroArt: {
    width: "100%",
    height: 228,
    borderRadius: radius.xl,
  },
  referencePill: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
  },
  referenceText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  petPill: {
    position: "absolute",
    left: spacing.md,
    bottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  petPillSafe: {
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderColor: colors.primarySoft,
  },
  petPillWarning: {
    backgroundColor: "rgba(251, 242, 226, 0.96)",
    borderColor: "rgba(169, 118, 42, 0.25)",
  },
  petPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  titleBlock: {
    gap: 3,
  },
  name: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.text,
  },
  scientific: {
    fontSize: 15,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  metaLine: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSubtle,
  },
  blockHeader: {
    marginTop: spacing.xs,
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: colors.text,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: "45%",
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  card: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  checkList: {
    gap: spacing.sm,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  checkIcon: {
    width: 18,
    height: 18,
    marginTop: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  checkText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: colors.text,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  infoIcon: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  infoBody: {
    flex: 1,
    gap: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textSubtle,
  },
  infoValue: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  issueCard: {
    backgroundColor: colors.warningSoft,
    borderColor: "transparent",
  },
  issueText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.warning,
  },
  issueHint: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  sourceText: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.textSubtle,
  },
  related: {
    gap: spacing.md,
  },
  relatedHeader: {
    gap: 2,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  relatedSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  relatedContent: {
    gap: spacing.md,
    paddingRight: spacing.xl,
  },
  relatedItem: {
    width: 164,
  },
  relatedCard: {
    flexBasis: "auto",
    width: "100%",
  },
  cta: {
    gap: spacing.sm,
  },
  ctaHint: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    color: colors.textMuted,
  },
});

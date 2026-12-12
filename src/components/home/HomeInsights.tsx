import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import type { CareTask } from "@/services/care";
import type { PlantCatalog } from "@/types/database";
import { HomeButton, HomePill, HomeState, HomeText } from "./HomeElements";
import { taskCounts } from "./HomeStats";
import { homeColors as c, homeStyles as s } from "./homeTheme";
import type { HomeResource } from "./useHomeData";

export function HomeScheduleSummary({ resource }: { resource: HomeResource<CareTask[]> }) {
  const router = useRouter();
  const { data, error, reload, isLoading } = resource;
  if (!data || error) return <HomeState loading={!error && isLoading} error={error} title="Ringkasan perawatan" onPress={() => void reload()} />;
  const counts = taskCounts(data);
  const rows = [
    { label: "Perlu perhatian", count: counts.overdue, color: c.danger },
    { label: "Hari ini", count: counts.today, color: c.amber },
    { label: "Mendatang", count: counts.upcoming, color: c.green },
  ];
  return (
    <View style={s.card}>
      <View style={s.row}>
        <View style={styles.roundIcon}><Ionicons name="analytics-outline" size={21} color={c.green} /></View>
        <HomeText variant="title" style={s.grow}>Ritme perawatan</HomeText>
        <HomePill label={`${data.length} jadwal`} tone="neutral" />
      </View>
      <HomeText variant="caption" tone="body">Sebaran jadwal aktif tanamanmu</HomeText>
      {rows.map((row) => (
        <View key={row.label} style={styles.barGroup}>
          <View style={styles.barLabels}>
            <HomeText variant="caption" tone="body">{row.label}</HomeText>
            <HomeText variant="label" style={{ color: row.count ? row.color : c.muted }}>{row.count} jadwal</HomeText>
          </View>
          <View style={styles.track} accessibilityRole="progressbar" accessibilityLabel={row.label} accessibilityValue={{ min: 0, max: Math.max(1, data.length), now: row.count, text: `${row.count} dari ${data.length} jadwal` }}>
            <View style={[styles.bar, { backgroundColor: row.color, width: `${data.length ? row.count / data.length * 100 : 0}%` }]} />
          </View>
        </View>
      ))}
      <HomeText variant="caption" tone="muted">{data.length ? "Buka detail tanaman untuk menyesuaikan jadwalnya." : "Jadwal akan terbentuk setelah tanaman ditambahkan."}</HomeText>
      <HomeButton secondary label="Kelola tanaman" icon="leaf-outline" onPress={() => router.push("/garden")} />
    </View>
  );
}

export function HomeTip({ resource, today }: { resource: HomeResource<PlantCatalog[]>; today: Date }) {
  const router = useRouter();
  const { data, error, reload, isLoading } = resource;
  const guides = data?.filter((item) => item.care_guide?.trim());
  const day = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86_400_000);
  const tip = guides?.length ? guides[day % guides.length] : null;
  return (
    <View style={s.section}>
      {error || !data ? <HomeState loading={!error && isLoading} error={error} title="Tips perawatan" description="Menyiapkan referensi dari ensiklopedia." onPress={() => void reload()} /> : (
        <View style={[s.card, styles.tip]}>
          <View style={s.row}>
            <View style={[styles.roundIcon, { backgroundColor: c.surface }]}><Ionicons name="bulb-outline" size={22} color={c.green} /></View>
            <View style={s.grow}>
              <HomeText style={styles.tipTitle}>Tips Hari Ini</HomeText>
              <HomeText variant="caption" tone="green">Dari ensiklopedia Seumula</HomeText>
            </View>
          </View>
          {tip ? <>
            <HomeText variant="title">Kenali {tip.common_name}</HomeText>
            <HomeText tone="body">{tip.care_guide}</HomeText>
            <HomeButton secondary label="Baca panduan" icon="arrow-forward" onPress={() => router.push({ pathname: "/catalog/[id]", params: { id: tip.id } })} />
          </> : <>
            <HomeText tone="body">Temukan referensi jenis tanaman dan panduan perawatannya di ensiklopedia.</HomeText>
            <HomeButton secondary label="Buka ensiklopedia" icon="book-outline" onPress={() => router.push("/encyclopedia")} />
          </>}
        </View>
      )}
    </View>
  );
}

export function HomeAttention({ tasks, onPress }: { tasks: CareTask[]; onPress: () => void }) {
  const overdue = tasks.filter((task) => task.status === "overdue");
  if (!overdue.length) return null;
  return (
    <View style={[s.card, styles.attention]}>
      <View style={s.row}>
        <View style={[styles.roundIcon, { backgroundColor: c.dangerSoft }]}><Ionicons name="leaf" size={22} color={c.danger} /></View>
        <View style={s.grow}>
          <HomeText variant="title">Ada yang menunggu dirawat</HomeText>
          <HomeText tone="body">{overdue.length} tugas melewati jadwal. Mulai dari {overdue[0].plant.nickname}, satu langkah kecil hari ini.</HomeText>
        </View>
      </View>
      <HomeButton label="Lihat tugas terlambat" icon="arrow-forward" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  roundIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: c.pale },
  barGroup: { gap: 6 },
  barLabels: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  track: { height: 8, borderRadius: 100, backgroundColor: c.inset, overflow: "hidden" },
  bar: { height: "100%", borderRadius: 100 },
  tip: { backgroundColor: c.pale, padding: 22 },
  tipTitle: { fontWeight: "600", fontSize: 16 },
  attention: { backgroundColor: "#FFF4EF" },
});

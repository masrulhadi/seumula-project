import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { HomeCommunity } from "@/components/home/HomeCommunity";
import { HomeFonts, HomePill, HomeText } from "@/components/home/HomeElements";
import { HomeAttention, HomeScheduleSummary, HomeTip } from "@/components/home/HomeInsights";
import { HomePlants } from "@/components/home/HomePlants";
import { HomeStats, taskCounts, type TaskFilter } from "@/components/home/HomeStats";
import { HomeTasks } from "@/components/home/HomeTasks";
import { homeColors as c, homeStyles as s } from "@/components/home/homeTheme";
import { useHomeData } from "@/components/home/useHomeData";
import { Avatar } from "@/components/ui/Avatar";
import { useFloatingTabBarSpace } from "@/components/ui/FloatingTabBar";
import { getReminderPermission } from "@/services/notifications";
import { useAuthStore } from "@/stores/auth";

type ReminderPermission = "granted" | "denied" | "undetermined" | null;

const PERMISSION_TEXT: Record<string, string> = {
  granted:
    "Pengingat lokal aktif: pukul 08.00 untuk tugas 7 hari ke depan.",
  denied:
    "Izin notifikasi diblokir. Aktifkan di pengaturan perangkat agar pengingat muncul.",
  undetermined:
    "Izin notifikasi belum diberikan. Pengingat muncul setelah izin diaktifkan.",
};

export default function HomeScreen() {
  return <HomeFonts><HomeDashboard /></HomeFonts>;
}

function HomeDashboard() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const tabBarSpace = useFloatingTabBarSpace();
  const [permission, setPermission] = useState<ReminderPermission>(null);
  const session = useAuthStore((state) => state.session);
  const home = useHomeData();
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [today, setToday] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tasksY = useRef(0);
  useFocusEffect(useCallback(() => { setToday(new Date()); }, []));

  const counts = taskCounts(home.tasks.data ?? []);
  const name = home.profile.data?.username || session?.user.user_metadata.username || "teman tumbuh";
  const date = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(today);
  const subtitle = home.tasks.data === null
    ? "Ruang kecil untuk merawat, berbagi, dan tumbuh bersama."
    : counts.today + counts.overdue > 0
      ? `${counts.today + counts.overdue} tugas perawatan menunggu sentuhanmu hari ini.`
      : "Pelan-pelan, satu daun dan satu cerita baru setiap hari.";

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === "web") {
        return;
      }

      let active = true;

      getReminderPermission()
        .then((status) => {
          if (active) {
            setPermission(status);
          }
        })
        .catch(() => {
          if (active) {
            setPermission(null);
          }
        });

      return () => {
        active = false;
      };
    }, []),
  );

  function showTasks(nextFilter: TaskFilter) {
    setFilter(nextFilter);
    scroll.current?.scrollTo({ y: tasksY.current, animated: true });
  }

  async function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    try { await home.refresh(); } finally { setRefreshing(false); setToday(new Date()); }
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
      <View style={styles.headerBorder}>
        <View style={[styles.header, styles.maxWidth]}>
          <View style={s.row}>
            <View style={styles.brandIcon}><Ionicons name="leaf-outline" size={21} color={c.green} /></View>
            <HomeText variant="title" style={styles.brand}>Seumula</HomeText>
          </View>
          <View style={s.row}>
            <Pressable accessibilityRole="button" accessibilityLabel="Muat ulang beranda" accessibilityState={{ busy: refreshing, disabled: refreshing }} disabled={refreshing} onPress={() => void refresh()} style={({ pressed }) => [styles.iconButton, pressed && s.pressed]}>
              <Ionicons name="refresh-outline" size={21} color={c.body} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Buka profil saya" onPress={() => router.push("/profile")} style={({ pressed }) => [styles.iconButton, pressed && s.pressed]}>
              <Avatar uri={home.profile.data?.avatar_url} name={name} size={34} />
            </Pressable>
          </View>
        </View>
      </View>
      <ScrollView ref={scroll} testID="home-scroll" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={c.green} colors={[c.green]} />}
        contentContainerStyle={[styles.content, styles.maxWidth, { paddingBottom: tabBarSpace + 32 }]}>
        <View style={styles.greeting}>
          <HomePill label="Ruang tumbuhmu, setiap hari" icon="ellipse" />
          <HomeText variant="display" accessibilityRole="header">Halo, {name}</HomeText>
          <HomeText tone="body" style={styles.subtitle}>{subtitle}</HomeText>
          {home.profile.error ? <Pressable accessibilityRole="button" onPress={() => void home.profile.reload()} style={styles.profileRetry}><HomeText variant="caption" tone="muted">Profil belum dimuat · Ketuk untuk coba lagi</HomeText></Pressable> : null}
        </View>
        <HomeStats plantCount={home.plants.data?.length} tasks={home.tasks.data} wide={wide} onPlants={() => router.push("/garden")} onTasks={showTasks} />
        {home.tasks.data ? <HomeAttention tasks={home.tasks.data} onPress={() => showTasks("overdue")} /> : null}
        <View style={[styles.columns, wide && styles.columnsWide]} onLayout={(event) => { tasksY.current = event.nativeEvent.layout.y; }}>
          <View style={styles.primaryColumn}>
            <View>
              <HomeTasks resource={home.tasks} filter={filter} onFilter={setFilter} date={date}
                completingId={home.action.completingId} success={home.action.success} actionError={home.action.error}
                onComplete={(id, plantName) => void home.complete(id, plantName)} />
            </View>
            <HomePlants resource={home.plants} tasks={home.tasks.data} wide={wide} />
            {wide ? <HomeCommunity resource={home.posts} /> : null}
          </View>
          <View style={[styles.secondaryColumn, wide && styles.sidebar]}>
            <HomeScheduleSummary resource={home.tasks} />
            <HomeTip resource={home.catalog} today={today} />
            {Platform.OS !== "web" ? <HomeText variant="caption" tone="muted">{PERMISSION_TEXT[permission ?? "undetermined"]}</HomeText> : null}
          </View>
          {!wide ? <HomeCommunity resource={home.posts} /> : null}
        </View>
        <View style={styles.footer}>
          <Ionicons name="leaf-outline" size={15} color={c.green} />
          <HomeText variant="caption" tone="muted">Tumbuh bersama, berbagi cerita.</HomeText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  maxWidth: { width: "100%", maxWidth: 1120, alignSelf: "center" },
  headerBorder: { backgroundColor: c.background, borderBottomColor: c.border, borderBottomWidth: StyleSheet.hairlineWidth },
  header: { minHeight: 68, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brandIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: c.lime },
  brand: { fontWeight: "700", letterSpacing: -0.5 },
  iconButton: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 24 },
  content: { paddingHorizontal: 20, paddingTop: 24, gap: 24 },
  greeting: { gap: 6 },
  subtitle: { maxWidth: 520 },
  profileRetry: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center" },
  columns: { gap: 24 },
  columnsWide: { flexDirection: "row", alignItems: "flex-start" },
  primaryColumn: { flex: 1, minWidth: 0, gap: 24 },
  secondaryColumn: { gap: 24 },
  sidebar: { width: 340 },
  footer: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, paddingVertical: 12 },
});

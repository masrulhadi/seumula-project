import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import type { CareTask } from "@/services/care";
import type { UserPlant } from "@/types/database";
import { HomeButton, HomeHeading, HomePill, HomeState, HomeText } from "./HomeElements";
import { taskDueLabel } from "./HomeTasks";
import { homeColors as c, homeStyles as s } from "./homeTheme";
import type { HomeResource } from "./useHomeData";

export function HomePlants({ resource, tasks, wide }: {
  resource: HomeResource<UserPlant[]>;
  tasks: CareTask[] | null;
  wide: boolean;
}) {
  const router = useRouter();
  const { data, error, isLoading, reload } = resource;
  return (
    <View style={s.section}>
      <HomeHeading title="Koleksi Tanamanku" action={data?.length ? `Semua (${data.length})` : "Buka kebun"} onPress={() => router.push("/garden")} />
      {error ? <HomeState error={error} title="Koleksi tanaman" onPress={() => void reload()} /> : null}
      {!data && !error ? <HomeState loading={isLoading} title="Koleksi tanaman" description="Mengambil koleksi dari kebunmu." /> : null}
      {data?.length === 0 ? (
        <View style={[s.card, styles.welcome]}>
          <Image source={require("@/assets/images/home-sprout.svg")} style={styles.artwork} contentFit="contain" accessibilityLabel="Ilustrasi tunas tanaman dalam pot" />
          <HomePill label="Satu tanaman, awal cerita baru" icon="sparkles-outline" />
          <HomeText variant="title">Mulai kebun kecilmu.</HomeText>
          <HomeText tone="body">Tambahkan tanaman pertamamu. Catat pertumbuhannya, rawat sedikit demi sedikit, dan tumbuh bersama.</HomeText>
          <View style={styles.welcomeActions}>
            <HomeButton label="Tambah tanaman" icon="add" onPress={() => router.push("/plant/new")} />
            <HomeButton secondary label="Jelajahi ensiklopedia" icon="book-outline" onPress={() => router.push("/encyclopedia")} />
          </View>
        </View>
      ) : null}
      {data && data.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carousel} style={styles.carouselHost}>
          {data.slice(0, 6).map((plant) => {
            const nextTask = tasks?.find((task) => task.plant.id === plant.id);
            return (
              <Pressable key={plant.id} accessibilityRole="button" accessibilityLabel={`Buka tanaman ${plant.nickname}`} onPress={() => router.push({ pathname: "/plant/[id]", params: { id: plant.id } })}
                style={({ pressed }) => [styles.plantCard, { width: wide ? 272 : 240 }, pressed && s.pressed]}>
                <View style={styles.imageArea}>
                  {plant.photo_url ? <Image source={{ uri: plant.photo_url }} style={styles.photo} contentFit="cover" transition={150} accessibilityLabel={`Foto ${plant.nickname}`} /> : (
                    <View style={styles.photoFallback}>
                      <Image source={require("@/assets/images/home-sprout.svg")} style={styles.fallbackArt} contentFit="contain" />
                    </View>
                  )}
                  {plant.location_type ? <View style={styles.location}><HomePill label={plant.location_type === "terang" ? "Cahaya terang" : "Tempat teduh"} tone="neutral" icon={plant.location_type === "terang" ? "sunny-outline" : "partly-sunny-outline"} /></View> : null}
                </View>
                <View style={styles.plantBody}>
                  <HomeText variant="label" tone="green" style={styles.species} numberOfLines={1}>{plant.species_name || "Tanaman di kebunmu"}</HomeText>
                  <HomeText variant="title" numberOfLines={1}>{plant.nickname}</HomeText>
                  <View style={styles.schedule}>
                    <Ionicons name="calendar-outline" size={16} color={nextTask?.status === "overdue" ? c.danger : c.green} />
                    <HomeText variant="caption" tone={nextTask?.status === "overdue" ? "danger" : "body"} style={s.grow} numberOfLines={1}>
                      {tasks === null ? "Jadwal belum dimuat" : nextTask ? taskDueLabel(nextTask) : "Belum ada jadwal aktif"}
                    </HomeText>
                    <Ionicons name="arrow-forward" size={16} color={c.green} />
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: { backgroundColor: c.pale, padding: 24, overflow: "hidden" },
  artwork: { width: 148, height: 148, alignSelf: "center", marginTop: -4, marginBottom: -4 },
  welcomeActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 4 },
  carouselHost: { marginHorizontal: -20 },
  carousel: { paddingHorizontal: 20, paddingBottom: 3, gap: 16 },
  plantCard: { borderRadius: 32, overflow: "hidden", backgroundColor: c.surface, boxShadow: "0px 2px 3px rgba(38, 58, 43, 0.035)" },
  imageArea: { height: 160, backgroundColor: c.inset },
  photo: { width: "100%", height: "100%" },
  photoFallback: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: c.pale },
  fallbackArt: { width: 150, height: 150 },
  location: { position: "absolute", right: 10, top: 10 },
  plantBody: { padding: 16, gap: 5 },
  species: { textTransform: "uppercase", letterSpacing: 0.55 },
  schedule: { flexDirection: "row", alignItems: "center", gap: 7, padding: 12, borderRadius: 100, backgroundColor: c.inset, marginTop: 8 },
});

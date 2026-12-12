import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { Avatar } from "@/components/ui/Avatar";
import { relativeTime } from "@/lib/format";
import { POST_LABEL_LABELS } from "@/lib/labels";
import type { PostWithMeta } from "@/services/posts";
import { HomeButton, HomeHeading, HomePill, HomeState, HomeText } from "./HomeElements";
import { homeColors as c, homeStyles as s } from "./homeTheme";
import type { HomeResource } from "./useHomeData";

export function HomeCommunity({ resource }: { resource: HomeResource<PostWithMeta[]> }) {
  const router = useRouter();
  const { data, error, isLoading, reload } = resource;
  return (
    <View style={s.section}>
      <HomeHeading title="Dari Komunitas" subtitle="Pengalaman kecil, inspirasi baru." action="Jelajahi" onPress={() => router.push("/community")} />
      {error || !data ? <HomeState loading={!error && isLoading} error={error} title="Kabar komunitas" description="Mengambil cerita terbaru dari komunitas." onPress={() => void reload()} /> : null}
      {data?.length === 0 ? <HomeState title="Jadi yang pertama berbagi" description="Pamerkan tanamanmu, ceritakan pengalaman, atau tanyakan perawatan ke komunitas." action="Buat posting" onPress={() => router.push("/post/new")} /> : null}
      {data?.map((post) => (
        <Pressable key={post.id} accessibilityRole="button" accessibilityLabel={`Baca posting ${post.author?.username ?? "pengguna"}`} onPress={() => router.push({ pathname: "/post/[id]", params: { id: post.id } })}
          style={({ pressed }) => [s.card, pressed && s.pressed]}>
          <View style={s.row}>
            <Avatar uri={post.author?.avatar_url} name={post.author?.username} size={36} />
            <View style={s.grow}>
              <HomeText style={styles.username} numberOfLines={1}>@{post.author?.username ?? "pengguna"}</HomeText>
              <HomeText variant="caption" tone="muted">{relativeTime(post.created_at)}</HomeText>
            </View>
            <HomePill label={POST_LABEL_LABELS[post.label] ?? post.label} tone="neutral" />
          </View>
          <View style={s.row}>
            <HomeText style={s.grow} tone="body" numberOfLines={3}>{post.content}</HomeText>
            {post.image_url ? <Image source={{ uri: post.image_url }} style={styles.photo} contentFit="cover" transition={150} accessibilityLabel="Foto posting komunitas" /> : null}
          </View>
          <View style={s.row}>
            <Ionicons name="heart-outline" size={16} color={c.muted} /><HomeText variant="caption" tone="muted">{post.like_count}</HomeText>
            <Ionicons name="chatbubble-outline" size={15} color={c.muted} /><HomeText variant="caption" tone="muted">{post.comment_count}</HomeText>
            <View style={s.grow} /><HomeText variant="label" tone="green">Baca posting</HomeText><Ionicons name="arrow-forward" size={16} color={c.green} />
          </View>
        </Pressable>
      ))}
      {data && data.length > 0 ? <HomeButton secondary label="Bagikan pengalamanmu" icon="create-outline" onPress={() => router.push("/post/new")} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  username: { fontWeight: "600", fontSize: 13 },
  photo: { width: 72, height: 72, borderRadius: 18, backgroundColor: c.inset },
});

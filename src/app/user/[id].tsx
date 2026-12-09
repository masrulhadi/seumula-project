import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { PlantCard } from "@/components/plant/PlantCard";
import { PostCard } from "@/components/post/PostCard";
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ErrorView,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { listPlantsByUser } from "@/services/plants";
import { listPostsByUser, type PostWithMeta } from "@/services/posts";
import { getProfile } from "@/services/profiles";
import { useAuthStore } from "@/stores/auth";
import type { Profile, UserPlant } from "@/types/database";

export default function PublicProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const userId = typeof params.id === "string" ? params.id : undefined;
  const viewerId = useAuthStore((state) => state.session?.user.id);
  const isSelf = Boolean(userId && viewerId === userId);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [plants, setPlants] = useState<UserPlant[]>([]);
  const [posts, setPosts] = useState<PostWithMeta[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(
    userId ? null : "Pengguna tidak ditemukan.",
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let active = true;

    Promise.all([
      getProfile(userId),
      listPlantsByUser(userId),
      listPostsByUser(userId),
    ])
      .then(([profileData, plantData, postData]) => {
        if (!active) {
          return;
        }

        if (!profileData) {
          setError("Pengguna tidak ditemukan.");
          return;
        }

        setProfile(profileData);
        setPlants(plantData);
        setPosts(postData);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat profil pengguna."));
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
  }, [userId, reloadKey]);

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title={profile ? `@${profile.username}` : "Profil Pengguna"}
        backTo="/community"
      />

      {isLoading ? (
        <LoadingView message="Memuat profil…" />
      ) : error && !profile ? (
        <ErrorView message={error} onRetry={retry} />
      ) : profile ? (
        <View style={styles.content}>
          <Card style={styles.headerCard}>
            <Avatar
              uri={profile.avatar_url}
              name={profile.username}
              size={72}
            />
            <View style={styles.identity}>
              <Text style={styles.username}>@{profile.username}</Text>
              <Text style={styles.joined}>
                Bergabung {formatDate(profile.created_at)}
              </Text>
            </View>
            {isSelf ? (
              <Button
                title="Ubah profil"
                size="sm"
                variant="secondary"
                onPress={() => router.push("/profile")}
              />
            ) : null}
          </Card>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Tanaman</Text>
              <Text style={styles.sectionCount}>{plants.length}</Text>
            </View>

            {plants.length === 0 ? (
              <Text style={styles.muted}>Belum menambahkan tanaman.</Text>
            ) : (
              <View style={styles.list}>
                {plants.map((plant) => (
                  <PlantCard
                    key={plant.id}
                    plant={plant}
                    onPress={() => router.push(`/plant/${plant.id}`)}
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Posting</Text>
              <Text style={styles.sectionCount}>{posts.length}</Text>
            </View>

            {posts.length === 0 ? (
              <Text style={styles.muted}>Belum membuat posting.</Text>
            ) : (
              <View style={styles.list}>
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onPress={() => router.push(`/post/${post.id}`)}
                  />
                ))}
              </View>
            )}
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={colors.danger}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </View>
      ) : (
        <EmptyState
          icon="person-outline"
          title="Pengguna tidak ditemukan"
          description="Profil ini mungkin sudah dihapus."
          actionLabel="Kembali ke komunitas"
          onAction={() => router.replace("/community")}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing.xl,
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  username: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  joined: {
    fontSize: 13,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSubtle,
  },
  list: {
    gap: spacing.md,
  },
  muted: {
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.danger,
  },
});

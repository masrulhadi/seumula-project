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
import { getMyRole, isStaff as roleIsStaff } from "@/lib/guard";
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
  const [canSeeContent, setCanSeeContent] = useState(true);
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
      getMyRole().catch(() => "user" as const),
    ])
      .then(([profileData, plantData, postData, viewerRole]) => {
        if (!active) {
          return;
        }

        if (!profileData) {
          setError("Pengguna tidak ditemukan.");
          return;
        }

        const viewerIsSelf = viewerId === userId;
        const viewerIsStaff = roleIsStaff(viewerRole);

        setProfile(profileData);
        setPlants(plantData);
        setPosts(postData);
        setCanSeeContent(
          !profileData.is_private || viewerIsSelf || viewerIsStaff,
        );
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
  }, [userId, viewerId, reloadKey]);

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
              name={profile.display_name || profile.username}
              size={72}
            />
            <View style={styles.identity}>
              <Text style={styles.displayName}>
                {profile.display_name || `@${profile.username}`}
              </Text>
              {profile.display_name ? (
                <Text style={styles.username}>@{profile.username}</Text>
              ) : null}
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

          {profile.bio ? (
            <Card style={styles.bioCard}>
              <Text style={styles.bio}>{profile.bio}</Text>
            </Card>
          ) : null}

          {!canSeeContent ? (
            <Card style={styles.privateCard}>
              <View style={styles.privateHeader}>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={styles.privateTitle}>Akun privat</Text>
              </View>
              <Text style={styles.privateText}>
                Tanaman dan posting akun ini hanya terlihat oleh pemiliknya.
                Fitur mengikuti belum tersedia di Seumula.
              </Text>
            </Card>
          ) : (
            <>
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
            </>
          )}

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
  displayName: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
  username: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textMuted,
  },
  joined: {
    fontSize: 13,
    color: colors.textMuted,
  },
  bioCard: {
    gap: spacing.xs,
  },
  bio: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text,
  },
  privateCard: {
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  privateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  privateTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.primary,
  },
  privateText: {
    fontSize: 13,
    lineHeight: 20,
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

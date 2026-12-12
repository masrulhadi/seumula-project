import { Stack, SplashScreen } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { colors } from "@/components/ui/theme";
import { syncNotifications } from "@/services/notifications";
import { useAuthStore } from "@/stores/auth";

void SplashScreen.preventAutoHideAsync().catch(() => {
  // Splash screen bisa saja sudah tersembunyi saat hot reload.
});

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const session = useAuthStore((state) => state.session);
  const isLoading = useAuthStore((state) => state.isLoading);
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (session) {
      void syncNotifications().catch(() => {
        // Notifikasi opsional; jangan ganggu alur masuk.
      });
    }
  }, [session]);

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync().catch(() => {
        // Abaikan bila splash sudah tidak aktif.
      });
    }
  }, [isLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Protected guard={Boolean(session)}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="plant/new" />
            <Stack.Screen name="plant/[id]" />
            <Stack.Screen name="plant/[id]/edit" />
            <Stack.Screen name="post/new" />
            <Stack.Screen name="post/[id]" />
            <Stack.Screen name="catalog/[id]" />
            <Stack.Screen name="user/[id]" />
            <Stack.Screen name="settings" />
          </Stack.Protected>

          <Stack.Protected guard={!session}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          {/* Tautan reset dari email membawa sesi pemulihan. Layar ini harus
              tetap bisa dibuka baik sebelum maupun sesudah sesi aktif. */}
          <Stack.Screen name="reset-password" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

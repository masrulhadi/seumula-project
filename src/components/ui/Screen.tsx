import type { PropsWithChildren } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, maxContentWidth } from "./theme";

const CONTENT_PADDING_BOTTOM = 40;

type ScreenProps = PropsWithChildren<{
  scroll?: boolean;
  center?: boolean;
  edges?: ("top" | "bottom" | "left" | "right")[];
  /**
   * Ruang tambahan di bagian bawah konten, mis. setinggi bottom navigation
   * yang mengambang agar item terakhir tidak tertutup.
   */
  bottomInset?: number;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}>;

/**
 * Pembungkus layar: safe area, lebar maksimum di web, dan padding konsisten.
 */
export function Screen({
  children,
  scroll = true,
  center = false,
  edges = ["top"],
  bottomInset = 0,
  style,
  contentContainerStyle,
}: ScreenProps) {
  return (
    <SafeAreaView style={[styles.safeArea, style]} edges={edges}>
      {scroll ? (
        <KeyboardAvoidingView
          style={styles.keyboardAvoid}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={[
              styles.content,
              { paddingBottom: CONTENT_PADDING_BOTTOM + bottomInset },
              center && styles.center,
              contentContainerStyle,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <View
          style={[
            styles.content,
            styles.fill,
            { paddingBottom: CONTENT_PADDING_BOTTOM + bottomInset },
            center && styles.center,
            contentContainerStyle,
          ]}
        >
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardAvoid: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: CONTENT_PADDING_BOTTOM,
  },
  fill: {
    flex: 1,
  },
  center: {
    justifyContent: "center",
  },
});

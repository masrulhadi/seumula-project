import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { BottomTabBarProps } from "expo-router/tabs";

import { colors, maxContentWidth, shadow } from "./theme";

/** Tinggi kapsul (tanpa jarak dari tepi bawah). */
export const FLOATING_TAB_BAR_HEIGHT = 62;

/** Jarak kapsul dari tepi bawah aman (di atas system navigation bar). */
export const FLOATING_TAB_BAR_GAP = 12;

/** Lebar & tinggi pil indikator halaman aktif. */
const ACTIVE_PILL_WIDTH = 58;
const ACTIVE_PILL_HEIGHT = 36;
const ICON_SIZE = 22;

/**
 * Jarak vertikal yang ditempati tab bar dari tepi bawah layar.
 * Dipakai layar ber-tab untuk memberi padding bawah konten.
 */
export function useFloatingTabBarSpace(): number {
  const insets = useSafeAreaInsets();
  return FLOATING_TAB_BAR_HEIGHT + FLOATING_TAB_BAR_GAP + insets.bottom;
}

/**
 * Bottom navigation bergaya "floating pill": kapsul mengambang, tanpa label
 * teks, dan indikator halaman aktif yang beranimasi di belakang ikon.
 *
 * Routing tetap sepenuhnya ditangani navigator Expo Router — komponen ini
 * hanya mengganti tampilan, bukan logika navigasi.
 */
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeIndex = state.index;
  const routes = state.routes;

  // Nilai animasi dibuat sekali; `useState` dipakai agar kompatibel dengan
  // aturan React Compiler (tidak membaca `ref.current` saat render).
  const [moveX] = useState(() => new Animated.Value(0));
  const [stretch] = useState(() => new Animated.Value(1));
  const itemWidthRef = useRef(0);
  const [itemWidth, setItemWidth] = useState(0);

  function slideTo(index: number) {
    if (!itemWidthRef.current) return;

    Animated.parallel([
      Animated.spring(moveX, {
        toValue: itemWidthRef.current * index,
        friction: 9,
        tension: 80,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(stretch, {
          toValue: 1.18,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.spring(stretch, {
          toValue: 1,
          friction: 6,
          tension: 90,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }

  useEffect(() => {
    slideTo(activeIndex);
    // Hanya perubahan tab yang memicu animasi indikator.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.host,
        { paddingBottom: Math.max(insets.bottom, FLOATING_TAB_BAR_GAP) },
      ]}
    >
      <View style={styles.capsule}>
        <View
          style={styles.menu}
          onLayout={(event) => {
            const nextWidth = event.nativeEvent.layout.width / routes.length;
            if (nextWidth > 0 && Math.abs(nextWidth - itemWidthRef.current) > 0.5) {
              itemWidthRef.current = nextWidth;
              setItemWidth(nextWidth);
              // Reposisikan tanpa animasi saat ukuran berubah (rotasi/web).
              moveX.setValue(nextWidth * activeIndex);
            }
          }}
        >
          {/* Lapisan indikator: satu pil yang digeser dengan animasi. */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.indicatorLayer,
              itemWidth > 0 && { width: itemWidth },
              { transform: [{ translateX: moveX }] },
            ]}
          >
            <Animated.View
              style={[styles.indicator, { transform: [{ scaleX: stretch }] }]}
            />
          </Animated.View>

          {routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = index === activeIndex;
            const label =
              options.tabBarAccessibilityLabel ??
              (typeof options.title === "string" ? options.title : route.name);
            const tint = isFocused ? colors.primary : colors.textSubtle;

            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            };

            const onLongPress = () => {
              emitter.emit({ type: "tabLongPress", target: route.key });
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={isFocused ? { selected: true } : {}}
                testID={options.tabBarButtonTestID ?? `tab-${route.name}`}
                onPress={onPress}
                onLongPress={onLongPress}
                style={({ pressed }) => [
                  styles.item,
                  pressed && styles.itemPressed,
                ]}
              >
                {options.tabBarIcon?.({
                  focused: isFocused,
                  color: tint,
                  size: ICON_SIZE,
                }) ?? (
                  <Ionicons name="ellipse-outline" size={ICON_SIZE} color={tint} />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
  },
  capsule: {
    width: "100%",
    maxWidth: maxContentWidth,
    alignSelf: "center",
    height: FLOATING_TAB_BAR_HEIGHT,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
    ...Platform.select({
      web: {
        boxShadow: "0 10px 30px rgba(27, 58, 42, 0.14)",
      } as object,
      default: {
        shadowColor: shadow.floating.shadowColor,
        shadowOpacity: shadow.floating.shadowOpacity,
        shadowRadius: shadow.floating.shadowRadius,
        shadowOffset: shadow.floating.shadowOffset,
        elevation: shadow.floating.elevation,
      },
    }),
  },
  menu: {
    flexDirection: "row",
    height: "100%",
    alignItems: "center",
  },
  indicatorLayer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  indicator: {
    width: ACTIVE_PILL_WIDTH,
    height: ACTIVE_PILL_HEIGHT,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  item: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  itemPressed: {
    opacity: 0.6,
  },
});

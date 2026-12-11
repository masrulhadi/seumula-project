import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { FloatingTabBar } from "@/components/ui/FloatingTabBar";
import { colors, type IconName } from "@/components/ui/theme";

/**
 * Ikon per tab: `outline` saat tidak aktif, versi terisi saat aktif.
 * Semua memakai ukuran & ketebalan garis yang sama agar sejajar.
 */
const TABS: {
  name: string;
  title: string;
  icon: IconName;
  iconActive: IconName;
}[] = [
  {
    name: "index",
    title: "Beranda",
    icon: "today-outline",
    iconActive: "today",
  },
  {
    name: "community",
    title: "Komunitas",
    icon: "people-outline",
    iconActive: "people",
  },
  {
    name: "garden",
    title: "Kebun",
    icon: "leaf-outline",
    iconActive: "leaf",
  },
  {
    name: "encyclopedia",
    title: "Ensiklopedia",
    icon: "book-outline",
    iconActive: "book",
  },
  {
    name: "profile",
    title: "Profil",
    icon: "person-circle-outline",
    iconActive: "person-circle",
  },
];

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarHideOnKeyboard: true,
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={focused ? tab.iconActive : tab.icon}
                size={size}
                color={color as string}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

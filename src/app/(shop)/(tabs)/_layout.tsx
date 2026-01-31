import { CustomTabsBar } from "@/src/components/TabsCustome";
import { useTheme } from "@/src/providers/ThemeProvider";
import { Ionicons, Octicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";

import { TouchableOpacity, View } from "react-native";

export default function TabLayout() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const iconColor = isDark ? "#FFFFFF" : "#000000";
  const router = useRouter();

  return (
    <Tabs
      tabBar={(props) => <CustomTabsBar {...props} />}
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: isDark ? "#000000" : "#FFFFFF",
        },
        headerTitleStyle: {
          color: isDark ? "#FFFFFF" : "#000000",
          fontSize: 25,
          fontWeight: "bold",
        },
        headerTintColor: isDark ? "#FFFFFF" : "#000000",
        headerTransparent: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Beranda",
          headerTitle: "Apple Store",
          headerLeft: () => (
            <View className="px-4">
              <Ionicons
                name="logo-apple"
                size={30}
                color={isDark ? "#FFFFFF" : "#000000"}
              />
            </View>
          ),
          headerRight: () => (
            <View className="flex-row items-center justify-between px-4">
              <View className="flex-row items-center gap-x-4">
                <TouchableOpacity
                  // onPress={() => router.push("/search")}
                  className="p-2 rounded-full bg-background-secondary "
                >
                  <Ionicons
                    name="search"
                    size={22}
                    color={isDark ? "#EBEBF5" : "#3C3C43"}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  // onPress={() => router.push("/notifications")}
                  className="p-2 rounded-full bg-background-secondary"
                >
                  <Ionicons
                    name="notifications"
                    size={22}
                    color={isDark ? "#EBEBF5" : "#3C3C43"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: "Products",
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push("/(shop)/carts")}
              className="mr-5 relative"
              activeOpacity={0.7}
            >
              <Ionicons name="cart-outline" size={30} color={iconColor} />
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerRight: () => (
            <TouchableOpacity
              className="mr-10"
              onPress={() => router.push("/edit-modal")}
            >
              <Octicons name="gear" size={24} color={iconColor} />
            </TouchableOpacity>
          ),
        }}
      />
    </Tabs>
  );
}

import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import React from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const CustomTabsBar = ({ state, navigation }: any) => {
  const insets = useSafeAreaInsets();

  // padding bottom untuk menghindari gesture bar/notch
  const bottomPadding =
    Platform.OS === "android" ? insets.bottom + 4 : Math.max(insets.bottom, 12);

  // Padding horizontal untuk memberi jarak dari tepi layar
  const horizontalPadding = 16;

  const tabs = [
    {
      key: "index",
      title: "Beranda",
      icon: (focused: boolean) => (
        <Ionicons
          name={focused ? "home" : "home-outline"}
          size={22}
          color={focused ? "#007AFF" : "#8E8E93"}
        />
      ),
    },
    {
      key: "products",
      title: "Products",
      icon: (focused: boolean) => (
        <Ionicons
          name={focused ? "cube" : "cube-outline"}
          size={22}
          color={focused ? "#007AFF" : "#8E8E93"}
        />
      ),
    },
    {
      key: "orders",
      title: "Orders",
      icon: (focused: boolean) => (
        <Ionicons
          name={focused ? "bag-handle" : "bag-handle-outline"}
          size={22}
          color={focused ? "#007AFF" : "#8E8E93"}
        />
      ),
    },
    {
      key: "profile",
      title: "Profile",
      icon: (focused: boolean) => (
        <Ionicons
          name={focused ? "person" : "person-outline"}
          size={22}
          color={focused ? "#007AFF" : "#8E8E93"}
        />
      ),
    },
  ];

  return (
    <View
      className="absolute bottom-0 left-0 right-0"
      style={{
        paddingHorizontal: horizontalPadding,
        paddingBottom: bottomPadding,
      }}
    >
      {/* Container dengan shadow dan rounded corners  */}
      <View className="relative rounded-full overflow-hidden border border-border bg-card shadow-lg">
        {/* Background Blur untuk iOS */}
        {Platform.OS === "ios" && (
          <BlurView
            intensity={80}
            tint="systemUltraThinMaterial"
            className="absolute inset-0"
          />
        )}

        {/* Background solid untuk Android */}
        {Platform.OS === "android" && (
          <View className="absolute inset-0 bg-card" />
        )}

        {/* Tabs Container */}
        <View className="flex-row items-center justify-between px-3 py-2">
          {tabs.map((tab, index) => {
            const route = state.routes.find((r: any) => r.name === tab.key);
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <TouchableOpacity
                key={tab.key}
                onPress={onPress}
                activeOpacity={0.7}
                className="items-center justify-center relative"
                style={{ flex: 1 }}
              >
                <View className="items-center justify-center relative z-10 py-1 px-2 rounded-full">
                  <View className="relative">{tab.icon(isFocused)}</View>
                  {/* Label */}
                  <Text
                    className={`text-sm font-medium mt-0.5 ${
                      isFocused
                        ? "text-primary font-semibold"
                        : "text-text-secondary"
                    }`}
                  >
                    {tab.title}
                  </Text>

                  {isFocused && (
                    <View className="w-1 h-1 bg-primary rounded-full mt-0.5" />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

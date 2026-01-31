import { useTheme } from "@/src/providers/ThemeProvider";
import { Stack } from "expo-router";
import React from "react";

export default function LayoutCart() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Stack
      screenOptions={{
        title: "Belanjaan Anda",
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: isDark ? "#000000" : "#FFFFFF",
        },
        headerTintColor: isDark ? "#FFFFFF" : "#000000",
        headerTitleStyle: {
          color: isDark ? "#FFFFFF" : "#000000",
          fontSize: 25,
          fontWeight: "bold",
        },
      }}
    />
  );
}

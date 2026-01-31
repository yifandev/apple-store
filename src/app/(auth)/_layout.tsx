import { useTheme } from "@/src/providers/ThemeProvider";
import { Stack } from "expo-router";
import React from "react";

export default function LayoutAuth() {
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: isDarkMode ? "#000000" : "#FFFFFF",
        },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}

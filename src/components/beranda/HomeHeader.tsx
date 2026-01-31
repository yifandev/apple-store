import { useTheme } from "@/src/providers/ThemeProvider";
import { useRouter } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function HomeHeader() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const router = useRouter();

  return (
    <View className="px-5 pt-2 pb-4">
      {/* Welcome Section */}
      <View className="">
        <Text className="text-3xl font-bold text-text dark:text-text">
          Welcome back,
        </Text>
        <Text className="text-3xl font-bold text-primary dark:text-primary">
          Apple Lover!
        </Text>
        <Text className="mt-2 text-base text-text-secondary dark:text-text-secondary">
          Discover the latest Apple products and exclusive deals
        </Text>
      </View>

      {/* Promo Banner */}
      <TouchableOpacity
        // onPress={() => router.push("/promo")}
        className="mt-6 rounded-2xl overflow-hidden"
        activeOpacity={0.9}
      >
        {/* Background Image */}
        <Image
          source={{
            uri: "https://images.pexels.com/photos/35271266/pexels-photo-35271266.jpeg",
          }}
          className="absolute w-full h-full"
          blurRadius={2} // optional: tambahkan blur untuk readability yang lebih baik
        />

        {/* Overlay untuk meningkatkan keterbacaan teks */}
        <View className="absolute w-full h-full bg-black/30" />

        <View className="p-5 relative z-10">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-white text-lg font-semibold">
                Special Offer
              </Text>
              <Text className="text-white text-2xl font-bold mt-1">
                Up to 20% Off
              </Text>
              <Text className="text-white text-sm mt-2">
                On selected MacBook models. Limited time only!
              </Text>
              <TouchableOpacity className="mt-4 bg-white rounded-full py-2 px-4 self-start">
                <Text className="text-primary font-semibold">Shop Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

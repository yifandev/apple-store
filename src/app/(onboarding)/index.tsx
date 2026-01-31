import { router } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function index() {
  return (
    <View className="justify-center flex-1 items-center">
      <TouchableOpacity
        className="px-4 py-4 rounded-full bg-accent"
        onPress={() => router.push("/login")}
      >
        <Text className="text-text-secondary">Menju Auth</Text>
      </TouchableOpacity>
    </View>
  );
}

import React from "react";
import { View } from "react-native";

interface SkeletonCategoriesProps {
  count?: number;
}

export default function SkeletonCategories({
  count = 5,
}: SkeletonCategoriesProps) {
  return (
    <View className="flex-row">
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} className="mr-4 items-center">
          {/* Circle skeleton for category image */}
          <View className="w-20 h-20 bg-secondary-light dark:bg-secondary-dark rounded-full mb-2 overflow-hidden">
            <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
          </View>

          {/* Text skeleton for category name */}
          <View className="w-16 h-4 bg-secondary-light dark:bg-secondary-dark rounded">
            <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
          </View>
        </View>
      ))}
    </View>
  );
}

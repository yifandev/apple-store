import React from "react";
import { View } from "react-native";

interface SkeletonProductsProps {
  count?: number;
  columns?: number;
}

export default function SkeletonProducts({
  count = 4,
  columns = 2,
}: SkeletonProductsProps) {
  const items = Array.from({ length: count });

  return (
    <View className="flex-row flex-wrap">
      {items.map((_, index) => (
        <View
          key={index}
          className={`mb-4 ${columns === 2 ? "w-1/2 px-2" : "w-full"}`}
        >
          <View className="bg-card dark:bg-card-dark rounded-lg overflow-hidden shadow-sm">
            {/* Product Image Skeleton */}
            <View className="aspect-square bg-secondary-light dark:bg-secondary-dark relative">
              <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
            </View>

            {/* Product Info Skeleton */}
            <View className="p-3">
              {/* Title Skeleton */}
              <View className="h-4 bg-secondary-light dark:bg-secondary-dark rounded mb-2">
                <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
              </View>

              {/* Price Skeleton */}
              <View className="h-5 w-20 bg-secondary-light dark:bg-secondary-dark rounded mb-3">
                <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
              </View>

              {/* Rating & Stock Skeleton */}
              <View className="flex-row items-center mb-3">
                <View className="h-3 w-12 bg-secondary-light dark:bg-secondary-dark rounded mr-2">
                  <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
                </View>

                <View className="ml-auto flex-row items-center">
                  <View className="w-2 h-2 bg-secondary-light dark:bg-secondary-dark rounded-full mr-1" />
                  <View className="h-3 w-16 bg-secondary-light dark:bg-secondary-dark rounded">
                    <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
                  </View>
                </View>
              </View>

              {/* Button Skeleton */}
              <View className="h-9 bg-secondary-light dark:bg-secondary-dark rounded-lg">
                <View className="flex-1 bg-secondary dark:bg-secondary-light animate-pulse" />
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import { fetchAllCategories } from "@/src/services/categories";
import { Category } from "@/src/types";
import { themes } from "@/src/utils/color-theme";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

// Skeleton Loader Component
const CategorySkeleton = () => (
  <View className="w-1/2 p-2">
    <View className="bg-secondary-light rounded-xl overflow-hidden">
      <View className="h-40 bg-secondary-dark/20 animate-pulse" />
      <View className="p-4">
        <View className="h-5 bg-secondary-dark/20 rounded-md mb-2 animate-pulse" />
        <View className="h-4 bg-secondary-dark/10 rounded-md w-3/4 animate-pulse" />
      </View>
    </View>
  </View>
);

// Category Card Component
const CategoryCard = ({ category }: { category: Category }) => (
  <TouchableOpacity
    className="w-1/2 p-2 active:opacity-90"
    onPress={() => console.log("Navigate to category:", category.slug)}
  >
    <View className="bg-card rounded-2xl overflow-hidden border border-card-border shadow-sm">
      {/* Image Container */}
      <View className="h-40 relative">
        {category.image ? (
          <Image
            source={{ uri: category.image }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-full bg-primary-light/20 justify-center items-center">
            <Ionicons
              name="grid"
              size={48}
              color={themes ? "#FFFFFF" : "#000000"}
            />
          </View>
        )}
        {/* Gradient Overlay */}
        <View className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/20 to-transparent" />
      </View>

      {/* Content */}
      <View className="p-4">
        <Text
          className="text-text font-semibold text-base mb-1"
          numberOfLines={1}
        >
          {category.name}
        </Text>
        <Text className="text-text-tertiary text-sm" numberOfLines={2}>
          Explore products in this category
        </Text>

        {/* Action Button */}
        <TouchableOpacity
          className="mt-3 bg-primary/10 rounded-lg py-2 items-center active:opacity-80"
          onPress={() =>
            router.push({
              pathname: "/categories/[id]",
              params: {
                id: category.id,
                name: category.name,
              },
            })
          }
        >
          <Text className="text-primary font-medium text-sm">
            View Products
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

// Header Component
const Header = () => (
  <View className="px-4 pb-2 pt-10">
    <Text className="text-3xl font-bold text-text mb-1">Categories</Text>
    <Text className="text-text-secondary text-base">
      Browse our curated collection of products
    </Text>
  </View>
);

export default function Index() {
  const [refreshing, setRefreshing] = useState(false);
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const iconColor = isDarkMode ? "#FFFFFF" : "#000000";

  // React Query untuk fetch categories
  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchAllCategories,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Handle refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Error State
  if (isError) {
    return (
      <View className="flex-1 bg-background">
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-20 h-20 bg-error/10 rounded-full justify-center items-center mb-4">
            <Ionicons name="alert-circle" size={40} color={iconColor} />
          </View>
          <Text className="text-text text-xl font-semibold mb-2">
            Failed to Load
          </Text>
          <Text className="text-text-secondary text-center mb-6">
            {error?.message || "Unable to load categories. Please try again."}
          </Text>
          <TouchableOpacity
            className="bg-primary rounded-full px-6 py-3"
            onPress={() => refetch()}
          >
            <Text className="text-white font-medium">Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Empty State
  if (!isLoading && categories.length === 0) {
    return (
      <View className="flex-1 bg-background">
        <Header />
        <View className="flex-1 justify-center items-center p-8">
          <View className="w-24 h-24 bg-primary/10 rounded-full justify-center items-center mb-4">
            <Ionicons name="folder-open" size={48} color={iconColor} />
          </View>
          <Text className="text-text text-xl font-semibold mb-2">
            No Categories Found
          </Text>
          <Text className="text-text-secondary text-center mb-6">
            Categories will appear here once they're added to the system.
          </Text>
          <TouchableOpacity
            className="bg-primary rounded-full px-6 py-3"
            onPress={() => refetch()}
          >
            <Text className="text-white font-medium">Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Header />

        {/* Categories Grid */}
        <View className="px-4">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-text text-lg font-semibold">
              All Categories
            </Text>
            <Text className="text-primary text-sm font-medium">
              {isLoading ? "Loading..." : `${categories.length} items`}
            </Text>
          </View>

          {isLoading ? (
            // Skeleton Loader
            <View className="flex-row flex-wrap">
              {[1, 2, 3, 4].map((i) => (
                <CategorySkeleton key={i} />
              ))}
            </View>
          ) : (
            // Categories Grid
            <View className="flex-row flex-wrap -mx-2">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View className="h-20" />
      </ScrollView>
    </View>
  );
}

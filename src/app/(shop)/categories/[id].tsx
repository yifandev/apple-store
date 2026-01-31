import ProductsList from "@/src/components/ProductsList";
import { useTheme } from "@/src/providers/ThemeProvider";
import { fetchCategoryById } from "@/src/services/categories";
import { fetchProductsByCategory as fetchProducts } from "@/src/services/products";
import { Product } from "@/src/types";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProductsByCategory() {
  const { id } = useLocalSearchParams<{ id: string; name: string }>();
  const { theme } = useTheme();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<"name" | "price" | "created_at">(
    "created_at",
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const isDark = theme === "dark";

  // Fetch category details
  const { data: category, isLoading: isLoadingCategory } = useQuery({
    queryKey: ["category", id],
    queryFn: () => fetchCategoryById(id!),
    enabled: !!id,
  });

  // Fetch products by category
  const {
    data: products = [],
    isLoading: isLoadingProducts,
    refetch,
  } = useQuery({
    queryKey: ["category-products", id, sortBy, sortOrder],
    queryFn: () => {
      return fetchProducts(id!);
    },
    enabled: !!id,
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: "/product/[id]",
      params: { id: product.id },
    });
  };

  const handleSortChange = (type: "name" | "price" | "created_at") => {
    if (sortBy === type) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(type);
      setSortOrder("desc");
    }
  };

  const getSortIcon = (type: "name" | "price" | "created_at") => {
    if (sortBy !== type) return "swap-vertical-outline";
    return sortOrder === "asc" ? "arrow-up-outline" : "arrow-down-outline";
  };

  const isLoading = isLoadingCategory || isLoadingProducts;

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-12 pb-4 border-b border-border">
        {/* Category Description */}
        {category?.image && (
          <View className="flex-row items-center mb-4">
            <Image
              source={{ uri: category.image }}
              className="w-16 h-16 rounded-xl mr-4"
              resizeMode="cover"
            />
            <View className="flex-1">
              <Text className="text-lg font-semibold text-text">
                {category.name}
              </Text>
              <Text className="text-text-secondary mt-1">
                {products.length} products available
              </Text>
            </View>
          </View>
        )}

        {/* Sort Options */}
        <View className="flex-row space-x-3 gap-x-3 mt-4">
          <TouchableOpacity
            onPress={() => handleSortChange("name")}
            className="flex-1 bg-card py-2 rounded-lg flex-row justify-center items-center"
          >
            <Ionicons
              name="text-outline"
              size={16}
              color={isDark ? "#FFFFFF" : "#000000"}
            />
            <Text className="ml-2 text-text font-medium">Name</Text>
            <Ionicons
              name={getSortIcon("name") as any}
              size={16}
              color={isDark ? "#8E8E93" : "#6C6C70"}
              className="ml-1"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleSortChange("price")}
            className="flex-1 bg-card py-2 rounded-lg flex-row justify-center items-center"
          >
            <Ionicons
              name="pricetag-outline"
              size={16}
              color={isDark ? "#FFFFFF" : "#000000"}
            />
            <Text className="ml-2 text-text font-medium">Price</Text>
            <Ionicons
              name={getSortIcon("price") as any}
              size={16}
              color={isDark ? "#8E8E93" : "#6C6C70"}
              className="ml-1"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleSortChange("created_at")}
            className="flex-1 bg-card py-2 rounded-lg flex-row justify-center items-center"
          >
            <Ionicons
              name="time-outline"
              size={16}
              color={isDark ? "#FFFFFF" : "#000000"}
            />
            <Text className="ml-2 text-text font-medium">Newest</Text>
            <Ionicons
              name={getSortIcon("created_at") as any}
              size={16}
              color={isDark ? "#8E8E93" : "#6C6C70"}
              className="ml-1"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Products List */}
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator
            size="large"
            color={isDark ? "#0A84FF" : "#007AFF"}
          />
          <Text className="mt-4 text-text-secondary">Loading products...</Text>
        </View>
      ) : products.length === 0 ? (
        <View className="flex-1 justify-center items-center p-8">
          <MaterialIcons
            name="category"
            size={64}
            color={isDark ? "#8E8E93" : "#E5E5EA"}
          />
          <Text className="text-xl font-bold text-center text-text mt-4">
            No Products Found
          </Text>
          <Text className="text-text-secondary text-center mt-2">
            There are no products available in this category yet.
          </Text>
        </View>
      ) : (
        <ProductsList
          products={products}
          isLoading={false}
          onProductPress={handleProductPress}
          showAddToCart={false} // Optional: disable Add to Cart in category view
        />
      )}
    </View>
  );
}

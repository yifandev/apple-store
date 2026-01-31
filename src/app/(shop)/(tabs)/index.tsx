import HomeHeader from "@/src/components/beranda/HomeHeader";
import CategoriesList from "@/src/components/CategoriesList";
import ProductsList from "@/src/components/ProductsList";
import { useTheme } from "@/src/providers/ThemeProvider";
import { fetchAllCategories } from "@/src/services/categories";
import { fetchAllProducts } from "@/src/services/products";
import { Category, Product } from "@/src/types";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { Suspense } from "react";
import {
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// Component untuk Categories dengan Suspense
function CategoriesSection() {
  const router = useRouter();

  // Gunakan useSuspenseQuery untuk data yang akan di-suspend
  const { data: categories } = useSuspenseQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: fetchAllCategories,
  });

  const handleCategoryPress = (category: Category) => {
    router.push({
      pathname: "/categories/[id]",
      params: {
        id: category.id,
        name: category.name,
      },
    });
  };

  const handleSeeAllCategories = () => {
    router.push("/categories");
  };

  return (
    <View className="px-4 pt-6 pb-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-text dark:text-text-dark">
          Categories
        </Text>
        <TouchableOpacity onPress={handleSeeAllCategories}>
          <Text className="text-base text-primary font-medium">See All</Text>
        </TouchableOpacity>
      </View>
      <CategoriesList
        categories={categories}
        onCategoryPress={handleCategoryPress}
      />
    </View>
  );
}

// Component untuk Products dengan Suspense
function ProductsSection() {
  const router = useRouter();

  // Gunakan useSuspenseQuery untuk data yang akan di-suspend
  const { data: products } = useSuspenseQuery<Product[]>({
    queryKey: ["products"],
    queryFn: fetchAllProducts,
  });

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: "/product/[id]",
      params: { id: product.id },
    });
  };

  const handleSeeAllProducts = () => {
    router.push("/products");
  };

  return (
    <View className="px-4 pt-2 pb-8 mb-40">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-text dark:text-text-dark">
          Featured Products
        </Text>
        <TouchableOpacity onPress={handleSeeAllProducts}>
          <Text className="text-base text-primary font-medium">See All</Text>
        </TouchableOpacity>
      </View>
      <ProductsList products={products} onProductPress={handleProductPress} />
    </View>
  );
}

// Fallback untuk Categories
function CategoriesFallback() {
  return (
    <View className="px-4 pt-6 pb-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-text dark:text-text-dark">
          Categories
        </Text>
        <TouchableOpacity>
          <Text className="text-base text-primary font-medium">See All</Text>
        </TouchableOpacity>
      </View>
      <CategoriesList isLoading={true} categories={[]} />
    </View>
  );
}

// Fallback untuk Products
function ProductsFallback() {
  return (
    <View className="px-4 pt-2 pb-8 mb-40">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-text dark:text-text-dark">
          Featured Products
        </Text>
        <TouchableOpacity>
          <Text className="text-base text-primary font-medium">See All</Text>
        </TouchableOpacity>
      </View>
      <ProductsList isLoading={true} products={[]} />
    </View>
  );
}

// Main HomeScreen Component
export default function HomeScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const isDark = theme === "dark";
  const [refreshing, setRefreshing] = React.useState(false);

  // Query untuk refetch (tanpa suspense)
  const { refetch: refetchCategories } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchAllCategories,
  });

  const { refetch: refetchProducts } = useQuery({
    queryKey: ["products"],
    queryFn: fetchAllProducts,
  });

  const handleRefresh = React.useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchCategories(), refetchProducts()]);
    } catch (error) {
      console.error("Error refreshing data:", error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchCategories, refetchProducts]);

  return (
    <View className="flex-1 bg-background dark:bg-background-dark ">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={isDark ? "#FFFFFF" : "#000000"}
            colors={[isDark ? "#0A84FF" : "#007AFF"]}
          />
        }
        className="flex-1"
      >
        {/* Header Section */}
        <HomeHeader />

        {/* Categories Section dengan Suspense */}
        <Suspense fallback={<CategoriesFallback />}>
          <CategoriesSection />
        </Suspense>

        {/* Products Section dengan Suspense */}
        <Suspense fallback={<ProductsFallback />}>
          <ProductsSection />
        </Suspense>
      </ScrollView>
    </View>
  );
}

import ProductsList from "@/src/components/ProductsList";
import { fetchAllProducts, searchProducts } from "@/src/services/products";
import { Product } from "@/src/types";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useTheme } from "@/src/providers/ThemeProvider";
import { Feather, FontAwesome } from "@expo/vector-icons";
import { Suspense, useEffect, useRef, useState } from "react";

// Component untuk Search Results dengan Suspense
function SearchResultsSection({ searchQuery }: { searchQuery: string }) {
  const { data: searchResults = [] } = useSuspenseQuery<Product[]>({
    queryKey: ["search-products", searchQuery],
    queryFn: () => searchProducts(searchQuery),
  });

  const router = useRouter();

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: "/product/[id]",
      params: { id: product.id },
    });
  };

  if (searchResults.length === 0) {
    return (
      <View className="py-12 items-center">
        <Feather name="package" size={48} color="var(--color-border)" />
        <Text className="text-lg font-medium text-text-secondary mt-4">
          No products found
        </Text>
        <Text className="text-sm text-text-tertiary mt-2 text-center">
          Try searching with different keywords
        </Text>
      </View>
    );
  }

  return (
    <>
      {/* Search Status */}
      <View className="mt-3 flex-row items-center">
        <Text className="text-sm text-text-secondary">
          Showing results for "
          <Text className="font-semibold text-primary">{searchQuery}</Text>"
        </Text>
        <View className="flex-1" />
        <Text className="text-sm text-text-tertiary">
          {searchResults.length} {searchResults.length === 1 ? "item" : "items"}
        </Text>
      </View>

      {/* Products List */}
      <View className="pt-6 pb-8">
        <ProductsList
          products={searchResults}
          onProductPress={handleProductPress}
          showAddToCart={true}
        />
      </View>
    </>
  );
}

// Component untuk All Products dengan Suspense
function AllProductsSection() {
  const { data: allProducts = [] } = useSuspenseQuery<Product[]>({
    queryKey: ["products"],
    queryFn: fetchAllProducts,
  });

  const router = useRouter();

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: "/product/[id]",
      params: { id: product.id },
    });
  };

  if (allProducts.length === 0) {
    return (
      <View className="py-12 items-center">
        <Feather name="package" size={48} color="var(--color-border)" />
        <Text className="text-lg font-medium text-text-secondary mt-4">
          No products available
        </Text>
        <Text className="text-sm text-text-tertiary mt-2">
          Check back later for new arrivals
        </Text>
      </View>
    );
  }

  return (
    <View className="pt-6 pb-8">
      <ProductsList
        products={allProducts}
        onProductPress={handleProductPress}
        showAddToCart={true}
      />
    </View>
  );
}

// Fallback untuk Search Results
function SearchResultsFallback() {
  return (
    <View className="pt-6 pb-8">
      <ProductsList isLoading={true} products={[]} showAddToCart={true} />
    </View>
  );
}

// Fallback untuk All Products
function AllProductsFallback() {
  return (
    <View className="pt-6 pb-8">
      <ProductsList isLoading={true} products={[]} showAddToCart={true} />
    </View>
  );
}

// Main Products Component
export default function Products() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const iconColor = isDark ? "#98989D" : "#8E8E93";
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // PERBAIKAN: Di React Native, setTimeout mengembalikan number
  const timeoutRef = useRef<number | null>(null);

  // Cleanup timeout saat komponen unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Handler untuk search dengan debounce sederhana
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);

    // Clear timeout sebelumnya
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
    }

    // Set timeout baru
    timeoutRef.current = setTimeout(() => {
      setIsSearching(text.length > 0);
    }, 300);
  };

  // Fungsi clear search
  const handleClearSearch = () => {
    setSearchQuery("");
    setIsSearching(false);
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return (
    <View className="flex-1 bg-background">
      <View className="bg-background px-4 pt-2 pb-4 border-b border-border">
        {/* Search Bar */}
        <View className="flex-row items-center bg-background-elevated rounded-full px-4 py-3 border border-border-light">
          <FontAwesome name="search" size={18} color={iconColor} />
          <TextInput
            className="flex-1 ml-3 text-base text-text"
            placeholder="Search products..."
            placeholderTextColor={iconColor}
            value={searchQuery}
            onChangeText={handleSearchChange}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={handleClearSearch}
              className="p-1.5 bg-background-secondary rounded-full"
            >
              <Feather name="x" size={16} color={iconColor} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content Area dengan ScrollView */}
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16 }}
      >
        {/* Conditional rendering berdasarkan search state */}
        {isSearching ? (
          <Suspense fallback={<SearchResultsFallback />}>
            <SearchResultsSection searchQuery={searchQuery} />
          </Suspense>
        ) : (
          <Suspense fallback={<AllProductsFallback />}>
            <AllProductsSection />
          </Suspense>
        )}
      </ScrollView>
    </View>
  );
}

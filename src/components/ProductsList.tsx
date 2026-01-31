import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCart } from "../hooks/useCart";
import { Product } from "../types";
import { formatCurrency } from "../utils/format";
import SkeletonProducts from "./Skeleton/SkeletonProducts";

interface ProductsListProps {
  products: Product[];
  isLoading?: boolean;
  onProductPress?: (product: Product) => void;
  showAddToCart?: boolean;
}

export default function ProductsList({
  products = [],
  isLoading = false,
  onProductPress,
  showAddToCart = true,
}: ProductsListProps) {
  const { addToCart, isAdding } = useCart();
  const [addingProductId, setAddingProductId] = React.useState<string | null>(
    null,
  );

  const handleAddToCart = async (product: Product) => {
    setAddingProductId(product.id);
    try {
      await addToCart(product.id, 1);
    } catch (error) {
      console.error("Add to cart error:", error);
    } finally {
      setAddingProductId(null);
    }
  };

  const renderProductItem = ({ item }: { item: Product }) => (
    <View className="w-1/2 px-2 mb-4">
      <TouchableOpacity
        onPress={() => onProductPress && onProductPress(item)}
        activeOpacity={0.7}
      >
        <View className="bg-card dark:bg-card-dark rounded-lg overflow-hidden shadow-sm">
          {/* Product Image */}
          <View className="aspect-square bg-gray-100 dark:bg-gray-800 relative">
            {item.images && item.images.length > 0 ? (
              <Image
                source={{ uri: item.images[0] }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <View className="flex-1 items-center justify-center">
                <Text className="text-text-secondary dark:text-text-secondary-dark">
                  No Image
                </Text>
              </View>
            )}

            {/* Out of Stock Overlay */}
            {item.stock <= 0 && (
              <View className="absolute inset-0 bg-black/50 items-center justify-center">
                <Text className="text-white font-semibold text-sm">
                  Out of Stock
                </Text>
              </View>
            )}
          </View>

          {/* Product Info */}
          <View className="p-3">
            <Text
              className="text-sm font-semibold text-text dark:text-text-dark mb-1"
              numberOfLines={2}
            >
              {item.name}
            </Text>

            <Text className="text-lg font-bold text-primary mb-1">
              {formatCurrency(item.price)}
            </Text>

            {/* Rating */}
            <View className="flex-row items-center mb-2">
              <Text className="text-xs text-text-secondary dark:text-text-secondary-dark mr-1">
                ⭐ {item.rating?.toFixed(1) || "0.0"}
              </Text>

              {/* Stock Indicator */}
              <View className="flex-row items-center ml-auto">
                <View
                  className={`w-2 h-2 rounded-full mr-1 ${
                    item.stock > 10
                      ? "bg-green-500"
                      : item.stock > 0
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                />
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  {item.stock > 0 ? `Stock: ${item.stock}` : "Out of Stock"}
                </Text>
              </View>
            </View>

            {/* Add to Cart Button */}
            {showAddToCart && item.stock > 0 && (
              <TouchableOpacity
                onPress={() => handleAddToCart(item)}
                disabled={isAdding || addingProductId === item.id}
                className={`mt-2 rounded-lg py-2 flex-row items-center justify-center ${
                  isAdding && addingProductId === item.id
                    ? "bg-primary"
                    : "bg-primary"
                }`}
                activeOpacity={0.8}
              >
                {isAdding && addingProductId === item.id ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Feather name="shopping-cart" size={16} color="white" />
                    <Text className="text-white font-semibold ml-2 text-sm">
                      Add to Cart
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            {/* View Details Button untuk produk yang out of stock */}
            {showAddToCart && item.stock <= 0 && (
              <TouchableOpacity
                onPress={() => onProductPress && onProductPress(item)}
                className="mt-2 bg-gray-300 dark:bg-gray-700 rounded-lg py-2"
                activeOpacity={0.8}
              >
                <Text className="text-gray-600 dark:text-gray-300 font-semibold text-center text-sm">
                  View Details
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View className="py-4">
        <SkeletonProducts count={4} columns={2} />
      </View>
    );
  }

  if (products.length === 0) {
    return (
      <View className="py-8 items-center">
        <Text className="text-text-secondary dark:text-text-secondary-dark">
          No products found
        </Text>
      </View>
    );
  }

  return (
    <View>
      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
      />
    </View>
  );
}

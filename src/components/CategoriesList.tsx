import React from "react";
import { FlatList, Image, Text, TouchableOpacity, View } from "react-native";
import { Category } from "../types";
import SkeletonCategories from "./Skeleton/SkeletonCategories";

interface CategoriesListProps {
  categories: Category[];
  isLoading?: boolean;
  onCategoryPress?: (category: Category) => void;
}

export default function CategoriesList({
  categories = [],
  isLoading = false,
  onCategoryPress,
}: CategoriesListProps) {
  const renderCategoryItem = ({ item }: { item: Category }) => {
    return (
      <TouchableOpacity
        className="mr-4 items-center"
        onPress={() => onCategoryPress && onCategoryPress(item)}
        activeOpacity={0.7}
      >
        <View className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full items-center justify-center mb-2 overflow-hidden">
          {item.image ? (
            <Image
              source={{ uri: item.image }}
              className="w-full h-full"
              resizeMode="cover"
              onError={(e) => console.log("Image error for:", item.name)}
            />
          ) : (
            <Text className="text-2xl font-bold text-primary">
              {item.name.charAt(0).toUpperCase()}
            </Text>
          )}
        </View>
        <Text
          className="text-sm font-medium text-text dark:text-text-dark text-center max-w-20"
          numberOfLines={2}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View className="py-4">
        <SkeletonCategories count={5} />
      </View>
    );
  }

  if (categories.length === 0) {
    console.log("CategoriesList: No categories found");
    return (
      <View className="py-4 items-center">
        <Text className="text-text-secondary dark:text-text-secondary-dark">
          No categories found
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={categories}
      renderItem={renderCategoryItem}
      keyExtractor={(item) => item.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingRight: 16 }}
    />
  );
}

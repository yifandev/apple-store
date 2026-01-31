import { useCart } from "@/src/hooks/useCart";
import { useTheme } from "@/src/providers/ThemeProvider";
import { Feather, Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInUp,
  FadeOutDown,
  Layout,
  SlideInRight,
  SlideOutLeft,
} from "react-native-reanimated";
import { validateCartItems } from "../../../services/cart";
import { formatCurrency } from "../../../utils/format";

export default function CartScreen() {
  const { theme } = useTheme();

  const {
    cartData,
    cartItems,
    isLoading,
    isUpdating,
    updateQuantity,
    removeItem,
    clearAllItems,
    refetchCart,
  } = useCart();

  const loadCart = async () => {
    await refetchCart();
  };

  const onRefresh = () => {
    loadCart();
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    await updateQuantity(itemId, newQuantity);
  };

  const handleRemoveItem = async (itemId: string) => {
    Alert.alert(
      "Hapus Item",
      "Apakah Anda yakin ingin menghapus item ini dari keranjang?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            await removeItem(itemId);
          },
        },
      ],
    );
  };

  const handleClearCart = async () => {
    if (!cartData?.id) return;

    Alert.alert(
      "Bersihkan Keranjang",
      "Apakah Anda yakin ingin menghapus semua item dari keranjang?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Bersihkan",
          style: "destructive",
          onPress: async () => {
            await clearAllItems(cartData.id);
          },
        },
      ],
    );
  };

  const handleCheckout = async () => {
    if (!cartItems.length) return;

    const validationIssues = await validateCartItems(cartItems);

    if (validationIssues.length > 0) {
      const issueMessages = validationIssues
        .map((issue) => `• ${issue.productName}: ${issue.issue}`)
        .join("\n");

      Alert.alert(
        "Stock Tidak Cukup",
        `Produk berikut stock tidak mencukupi:\n\n${issueMessages}`,
        [{ text: "OK" }],
      );
      return;
    }

    Alert.alert("Checkout", "Redirect ke halaman pembayaran");
  };

  const renderCartItem = (item: any, index: number) => {
    const product = item.products;
    if (!product) return null;

    return (
      <Animated.View
        key={item.id}
        entering={SlideInRight.delay(index * 50)}
        exiting={SlideOutLeft}
        layout={Layout.springify()}
        className="bg-card rounded-2xl mb-3 p-4 border border-border shadow-lg"
      >
        <View className="flex-row">
          {/* Product Image */}
          <View className="w-24 h-24 rounded-xl bg-background-secondary overflow-hidden mr-4 border border-border">
            {product.image_url ? (
              <Image
                source={{ uri: product.image_url }}
                className="w-full h-full"
                resizeMode="cover"
              />
            ) : (
              <View className="w-full h-full items-center justify-center bg-background-secondary">
                <Feather
                  name="shopping-bag"
                  size={28}
                  color={theme === "dark" ? "#98989D" : "#8E8E93"}
                />
              </View>
            )}
            {/* Stock Badge */}
            {(product.stock || 0) <= 5 && (product.stock || 0) > 0 && (
              <Animated.View
                entering={FadeInUp}
                className="absolute top-2 left-2 bg-warning/90 px-2 py-1 rounded-full"
              >
                <Text className="text-white text-xs font-semibold">
                  Sisa {product.stock}
                </Text>
              </Animated.View>
            )}
          </View>

          {/* Product Details */}
          <View className="flex-1">
            <Text
              className="text-text font-bold text-lg mb-1"
              numberOfLines={2}
            >
              {product.name}
            </Text>
            <Text className="text-primary font-bold text-xl mb-3">
              {formatCurrency(product.price || 0)}
            </Text>

            {/* Stock Status */}
            <View className="flex-row items-center mb-4">
              <View
                className={`w-2.5 h-2.5 rounded-full mr-2 ${
                  (product.stock || 0) > 10
                    ? "bg-success"
                    : (product.stock || 0) > 0
                      ? "bg-warning"
                      : "bg-error"
                }`}
              />
              <Text className="text-text-secondary text-sm font-medium">
                Stok: {product.stock || 0}
              </Text>
            </View>

            {/* Quantity Controls */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center bg-background-secondary rounded-xl border border-border">
                <TouchableOpacity
                  className="p-3"
                  onPress={() =>
                    handleUpdateQuantity(item.id, item.quantity - 1)
                  }
                  disabled={item.quantity <= 1 || isUpdating}
                  activeOpacity={0.6}
                >
                  <Ionicons
                    name="remove"
                    size={20}
                    color={
                      item.quantity <= 1
                        ? theme === "dark"
                          ? "#48484A"
                          : "#C7C7CC"
                        : theme === "dark"
                          ? "#EBEBF5"
                          : "#000000"
                    }
                  />
                </TouchableOpacity>

                <View className="min-w-[40px] items-center">
                  {isUpdating ? (
                    <ActivityIndicator size="small" color="#007AFF" />
                  ) : (
                    <Text className="text-text font-bold text-base">
                      {item.quantity}
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  className="p-3"
                  onPress={() =>
                    handleUpdateQuantity(item.id, item.quantity + 1)
                  }
                  disabled={isUpdating || (product.stock || 0) <= item.quantity}
                  activeOpacity={0.6}
                >
                  <Ionicons
                    name="add"
                    size={20}
                    color={
                      (product.stock || 0) <= item.quantity
                        ? theme === "dark"
                          ? "#48484A"
                          : "#C7C7CC"
                        : theme === "dark"
                          ? "#EBEBF5"
                          : "#000000"
                    }
                  />
                </TouchableOpacity>
              </View>

              {/* Remove Button */}
              <TouchableOpacity
                className="w-12 h-12 items-center justify-center bg-error/10 rounded-xl"
                onPress={() => handleRemoveItem(item.id)}
                disabled={isUpdating}
                activeOpacity={0.6}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="#FF3B30" />
                ) : (
                  <Feather name="trash-2" size={20} color="#FF3B30" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Subtotal */}
        <Animated.View
          entering={FadeInUp.delay(300)}
          className="mt-4 pt-3 border-t border-border-light"
        >
          <View className="flex-row justify-between items-center">
            <Text className="text-text-secondary text-sm font-medium">
              Subtotal
            </Text>
            <Text className="text-text font-bold text-lg">
              {formatCurrency((product.price || 0) * item.quantity)}
            </Text>
          </View>
        </Animated.View>
      </Animated.View>
    );
  };

  const renderEmptyCart = () => (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutDown}
      className="flex-1 items-center justify-center px-8 bg-background"
    >
      <View className="w-32 h-32 rounded-full bg-primary/10 items-center justify-center mb-8">
        <Ionicons
          name="cart-outline"
          size={64}
          color={theme === "dark" ? "#0A84FF" : "#007AFF"}
        />
      </View>
      <Text className="text-text font-bold text-2xl mb-4 text-center">
        Keranjang Kosong
      </Text>
      <Text className="text-text-secondary text-center mb-8 text-base leading-6">
        Tambahkan produk favorit Anda ke keranjang untuk mulai berbelanja
      </Text>
      <TouchableOpacity
        className="bg-primary rounded-2xl px-8 py-4 shadow-lg"
        activeOpacity={0.8}
      >
        <Text className="text-white font-bold text-base">Jelajahi Produk</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderCartSummary = () => {
    if (!cartItems.length) return null;

    const totalPrice = cartItems.reduce((total, item) => {
      const price = item.products?.price || 0;
      return total + price * item.quantity;
    }, 0);

    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    return (
      <Animated.View
        entering={FadeInUp.delay(500)}
        className="bg-card border border-border pt-6 px-6 pb-8 shadow-2xl rounded-md"
      >
        <View className="mb-6">
          <Text className="text-text-secondary text-sm font-medium mb-4">
            RINGKASAN BELANJA
          </Text>
          <View className="space-y-3 mb-4">
            <View className="flex-row justify-between">
              <Text className="text-text-secondary text-base">Total Item</Text>
              <Text className="text-text font-semibold">{totalItems} item</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-text-secondary text-base">
                Jenis Produk
              </Text>
              <Text className="text-text font-semibold">
                {cartItems.length} produk
              </Text>
            </View>
          </View>
          <View className="h-px bg-border my-4" />
          <View className="flex-row justify-between items-center">
            <Text className="text-text font-bold text-lg">Total Harga</Text>
            <Text className="text-primary font-bold text-2xl">
              {formatCurrency(totalPrice)}
            </Text>
          </View>
        </View>

        <View className="flex-row space-x-3 gap-x-1.5 mb-6">
          <TouchableOpacity
            className="flex-1 bg-background-secondary rounded-xl p-2 items-center justify-center border border-border"
            onPress={handleClearCart}
            disabled={isUpdating || !cartItems.length}
            activeOpacity={0.7}
          >
            {isUpdating ? (
              <ActivityIndicator size="small" color="#FF3B30" />
            ) : (
              <>
                <Feather name="trash-2" size={18} color="#FF3B30" />
                <Text className="text-error font-medium mt-1 text-xs">
                  Bersihkan
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 bg-primary rounded-xl p-2 items-center justify-center flex-row"
            onPress={handleCheckout}
            disabled={!cartItems.length}
            activeOpacity={0.8}
            style={{ opacity: !cartItems.length ? 0.5 : 1 }}
          >
            <Ionicons name="card-outline" size={18} color="#FFFFFF" />
            <Text className="text-white font-semibold ml-1.5 text-sm">
              Checkout
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color="#FFFFFF"
              style={{ marginLeft: 2 }}
            />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-background-secondary items-center justify-center">
        <ActivityIndicator
          size="large"
          color={theme === "dark" ? "#0A84FF" : "#007AFF"}
        />
        <Text className="text-text-secondary mt-4 text-base font-medium">
          Memuat keranjang...
        </Text>
      </View>
    );
  }

  if (!cartItems.length) {
    return renderEmptyCart();
  }

  return (
    <View className="flex-1 bg-background">
      {/* Cart Items */}
      <ScrollView
        className="flex-1 px-5 pt-5"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={onRefresh}
            colors={[theme === "dark" ? "#0A84FF" : "#007AFF"]}
            tintColor={theme === "dark" ? "#0A84FF" : "#007AFF"}
          />
        }
      >
        {cartItems.map((item, index) => renderCartItem(item, index))}
        <View className="h-40" />
      </ScrollView>

      {/* Fixed Summary at Bottom */}
      {renderCartSummary()}
    </View>
  );
}

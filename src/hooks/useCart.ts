import { useCallback } from "react";
import Toast from "react-native-toast-message";
import { useCartData, useCartMutations } from "../services/cart";
import { useCartStore } from "../store/cartStore";
import { useAuthContext } from "./use-auth-context";

export const useCart = () => {
  const { session } = useAuthContext();
  const userId = session?.user?.id;

  // Get cart data with React Query
  const { cart: cartData, isLoading, refetch } = useCartData(userId || "");

  // Get cart mutations
  const {
    addToCartMutation,
    updateQuantityMutation,
    removeItemMutation,
    clearCartMutation,
  } = useCartMutations();

  // Get Zustand store state
  const {
    cartItems,
    isAdding,
    isUpdating,
    setAdding,
    setUpdating,

    setCartItems,
  } = useCartStore();

  const addToCart = useCallback(
    async (productId: string, quantity: number = 1) => {
      if (!session?.user?.id) {
        Toast.show({
          type: "error",
          text1: "Login Required",
          text2: "Please login to add items to cart",
        });
        return null;
      }

      setAdding(true);
      try {
        const result = await addToCartMutation.mutateAsync({
          userId: session.user.id,
          productId,
          quantity,
        });

        if (result) {
          Toast.show({
            type: "success",
            text1: "Success",
            text2: "Added to cart successfully",
          });
        }
        return result;
      } catch (error: any) {
        console.error("Add to cart error:", error);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.message || "Failed to add to cart",
        });
        return null;
      } finally {
        setAdding(false);
      }
    },
    [session?.user?.id, addToCartMutation, setAdding],
  );

  const updateQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      if (quantity < 1) return;

      setUpdating(true);
      try {
        await updateQuantityMutation.mutateAsync({ cartItemId, quantity });
      } catch (error: any) {
        console.error("Update quantity error:", error);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.message || "Failed to update quantity",
        });
        throw error;
      } finally {
        setUpdating(false);
      }
    },
    [updateQuantityMutation, setUpdating],
  );

  const removeItem = useCallback(
    async (cartItemId: string) => {
      try {
        await removeItemMutation.mutateAsync(cartItemId);
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Item removed from cart",
        });
      } catch (error: any) {
        console.error("Remove item error:", error);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.message || "Failed to remove item",
        });
        throw error;
      }
    },
    [removeItemMutation],
  );

  const clearAllItems = useCallback(
    async (cartId: string) => {
      try {
        await clearCartMutation.mutateAsync(cartId);
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Cart cleared successfully",
        });
      } catch (error: any) {
        console.error("Clear cart error:", error);
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.message || "Failed to clear cart",
        });
        throw error;
      }
    },
    [clearCartMutation],
  );

  return {
    // State
    cartData,
    cartItems,
    isLoading,
    isAdding,
    isUpdating,

    // Actions
    addToCart,
    updateQuantity,
    removeItem,
    clearAllItems,
    refetchCart: refetch,

    setCartItems,
  };
};

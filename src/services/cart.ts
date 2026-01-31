import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useCartStore } from "../store/cartStore";
import { Cart, CartItem, Product } from "../types";

export interface CartWithItems extends Cart {
  cart_items?: CartItemWithProduct[];
}

export interface CartItemWithProduct extends CartItem {
  products?: Product;
}

/**
 * Hook untuk mendapatkan cart dengan React Query
 */
export const useCartData = (userId: string) => {
  const { data: cartData, ...query } = useQuery({
    queryKey: ["cart", userId],
    queryFn: async () => {
      if (!userId) return null;
      return await fetchCartWithItems(userId);
    },
    enabled: !!userId,
  });

  // Sync dengan store
  const setCartItems = useCartStore((state) => state.setCartItems);

  useEffect(() => {
    if (cartData?.cart_items) {
      setCartItems(cartData.cart_items as any);
    }
  }, [cartData?.cart_items]);

  return { cart: cartData, ...query };
};

/**
 * Hook untuk cart mutations dengan React Query
 */
export const useCartMutations = () => {
  const queryClient = useQueryClient();
  const cartStore = useCartStore();

  // Add to cart mutation
  const addToCartMutation = useMutation({
    mutationFn: async ({
      userId,
      productId,
      quantity = 1,
    }: {
      userId: string;
      productId: string;
      quantity?: number;
    }) => {
      const cart = await getOrCreateCart(userId);
      if (!cart) throw new Error("Failed to get or create cart");

      const isStockAvailable = await checkProductStock(productId, quantity);
      if (!isStockAvailable) throw new Error("Out of stock");

      const result = await addToCart(cart.id, productId, quantity);
      if (!result) throw new Error("Failed to add to cart");
      return result;
    },
    onSuccess: (_, variables) => {
      // Invalidate cart query
      queryClient.invalidateQueries({ queryKey: ["cart", variables.userId] });
    },
  });

  // Update quantity mutation
  const updateQuantityMutation = useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
    }: {
      cartItemId: string;
      quantity: number;
    }) => updateCartItemQuantity(cartItemId, quantity),
    onMutate: async (variables) => {
      // Optimistic update
      cartStore.updateCartItem(variables.cartItemId, {
        quantity: variables.quantity,
      });
    },
    onSuccess: (_, variables) => {
      const userId = cartStore.cartItems.find(
        (item) => item.id === variables.cartItemId,
      )?.cart_id;
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      }
    },
    onError: (_, variables) => {
      // Revert optimistic update on error
      const originalItem = cartStore.getCartItemById(variables.cartItemId);
      if (originalItem) {
        cartStore.updateCartItem(variables.cartItemId, {
          quantity: originalItem.quantity,
        });
      }
    },
  });

  // Remove item mutation
  const removeItemMutation = useMutation({
    mutationFn: (cartItemId: string) => removeFromCart(cartItemId),
    onMutate: (cartItemId) => {
      // Optimistic update
      const itemToRemove = cartStore.getCartItemById(cartItemId);
      cartStore.removeCartItem(cartItemId);
      return { itemToRemove };
    },
    onSuccess: (_, cartItemId) => {
      const userId = cartStore.cartItems.find(
        (item) => item.id === cartItemId,
      )?.cart_id;
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      }
    },
    onError: (_, cartItemId, context) => {
      // Revert optimistic update
      if (context?.itemToRemove) {
        cartStore.addCartItem(context.itemToRemove);
      }
    },
  });

  // Clear cart mutation
  const clearCartMutation = useMutation({
    mutationFn: (cartId: string) => clearCart(cartId),
    onMutate: () => {
      // Optimistic update
      cartStore.clearCart();
    },
    onSuccess: (_, cartId) => {
      queryClient.invalidateQueries({ queryKey: ["cart", cartId] });
    },
    onError: () => {
      // Revert optimistic update by reloading
      const userId = cartStore.cartItems[0]?.cart_id;
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      }
    },
  });

  return {
    addToCartMutation,
    updateQuantityMutation,
    removeItemMutation,
    clearCartMutation,
  };
};

/**
 * Fetch atau buat cart untuk user
 * @param userId - ID user
 * @returns Cart data atau null
 */
export const getOrCreateCart = async (userId: string): Promise<Cart | null> => {
  try {
    // Cek apakah cart sudah ada
    let { data: existingCart, error: fetchError } = await supabase
      .from("carts")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (fetchError && fetchError.code !== "PGRST116") {
      throw fetchError;
    }

    // Jika cart sudah ada, return
    if (existingCart) {
      return existingCart;
    }

    // Jika belum, buat cart baru
    const { data: newCart, error: createError } = await supabase
      .from("carts")
      .insert({ user_id: userId })
      .select()
      .single();

    if (createError) {
      throw createError;
    }

    return newCart;
  } catch (error) {
    console.error("Failed to get or create cart:", error);
    return null;
  }
};

/**
 * Fetch cart dengan semua items dan product details
 * @param userId - ID user
 * @returns Cart dengan items atau null
 */
export const fetchCartWithItems = async (
  userId: string,
): Promise<CartWithItems | null> => {
  try {
    const { data, error } = await supabase
      .from("carts")
      .select(
        `
        *,
        cart_items (
          *,
          products (*)
        )
      `,
      )
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return data || null;
  } catch (error) {
    console.error("Failed to fetch cart with items:", error);
    return null;
  }
};

/**
 * Fetch hanya cart items dengan product details
 * @param cartId - ID cart
 * @returns Array of cart items dengan product details
 */
export const fetchCartItems = async (
  cartId: string,
): Promise<CartItemWithProduct[]> => {
  try {
    const { data, error } = await supabase
      .from("cart_items")
      .select(
        `
        *,
        products (*)
      `,
      )
      .eq("cart_id", cartId);

    if (error) {
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error("Failed to fetch cart items:", error);
    return [];
  }
};

/**
 * Add item ke cart
 * @param cartId - ID cart
 * @param productId - ID product
 * @param quantity - Jumlah item
 * @returns Created cart item atau null
 */
export const addToCart = async (
  cartId: string,
  productId: string,
  quantity: number = 1,
): Promise<CartItem | null> => {
  try {
    // Cek apakah item sudah ada di cart
    const { data: existingItem } = await supabase
      .from("cart_items")
      .select("*")
      .eq("cart_id", cartId)
      .eq("product_id", productId)
      .single();

    if (existingItem) {
      // Update quantity jika item sudah ada
      return updateCartItemQuantity(
        existingItem.id,
        existingItem.quantity + quantity,
      );
    }

    // Insert item baru
    const { data, error } = await supabase
      .from("cart_items")
      .insert({
        cart_id: cartId,
        product_id: productId,
        quantity,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to add to cart:", error);
    return null;
  }
};

/**
 * Update quantity item di cart
 * @param cartItemId - ID cart item
 * @param quantity - Quantity baru (minimum 1)
 * @returns Updated cart item atau null
 */
export const updateCartItemQuantity = async (
  cartItemId: string,
  quantity: number,
): Promise<CartItem | null> => {
  try {
    // Validasi minimum quantity
    if (quantity < 1) {
      return null;
    }

    const { data, error } = await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("id", cartItemId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to update cart item quantity:", error);
    return null;
  }
};

/**
 * Remove item dari cart
 * @param cartItemId - ID cart item yang akan dihapus
 * @returns Success boolean
 */
export const removeFromCart = async (cartItemId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId);

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error("Failed to remove from cart:", error);
    return false;
  }
};

/**
 * Clear semua items dari cart
 * @param cartId - ID cart
 * @returns Success boolean
 */
export const clearCart = async (cartId: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cartId);

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error("Failed to clear cart:", error);
    return false;
  }
};

/**
 * Get cart item by ID
 * @param cartItemId - ID cart item
 * @returns Cart item dengan product details atau null
 */
export const getCartItem = async (
  cartItemId: string,
): Promise<CartItemWithProduct | null> => {
  try {
    const { data, error } = await supabase
      .from("cart_items")
      .select(
        `
        *,
        products (*)
      `,
      )
      .eq("id", cartItemId)
      .single();

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error("Failed to get cart item:", error);
    return null;
  }
};

/**
 * Calculate total price dari cart items
 * @param cartItems - Array of cart items dengan product
 * @returns Total price
 */
export const calculateCartTotal = (
  cartItems: CartItemWithProduct[],
): number => {
  return cartItems.reduce((total, item) => {
    const price = item.products?.price || 0;
    return total + price * item.quantity;
  }, 0);
};

/**
 * Check apakah product stock cukup
 * @param productId - ID product
 * @param requiredQuantity - Jumlah yang dibutuhkan
 * @returns Boolean apakah stock cukup
 */
export const checkProductStock = async (
  productId: string,
  requiredQuantity: number,
): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("stock")
      .eq("id", productId)
      .single();

    if (error) {
      throw error;
    }

    return (data?.stock || 0) >= requiredQuantity;
  } catch (error) {
    console.error("Failed to check product stock:", error);
    return false;
  }
};

/**
 * Get cart summary (total items, total price)
 * @param cartItems - Array of cart items
 * @returns Object dengan total items dan total price
 */
export const getCartSummary = (cartItems: CartItemWithProduct[]) => {
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = calculateCartTotal(cartItems);

  return {
    totalItems,
    totalPrice,
    itemCount: cartItems.length,
  };
};

/**
 * Validate cart items (check stock availability)
 * @param cartItems - Array of cart items
 * @returns Array of items dengan stock issues (empty jika semua OK)
 */
export const validateCartItems = async (
  cartItems: CartItemWithProduct[],
): Promise<Array<{ itemId: string; productName: string; issue: string }>> => {
  const issues: Array<{ itemId: string; productName: string; issue: string }> =
    [];

  for (const item of cartItems) {
    const isStockSufficient = await checkProductStock(
      item.product_id,
      item.quantity,
    );

    if (!isStockSufficient) {
      issues.push({
        itemId: item.id,
        productName: item.products?.name || "Unknown Product",
        issue: "Stock tidak cukup",
      });
    }
  }

  return issues;
};

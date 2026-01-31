import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CartItemWithProduct } from "../types";

interface CartState {
  cartItems: CartItemWithProduct[];
  isLoading: boolean;
  isUpdating: boolean;
  isAdding: boolean;

  // Actions
  setCartItems: (items: CartItemWithProduct[]) => void;
  addCartItem: (item: CartItemWithProduct) => void;
  updateCartItem: (
    itemId: string,
    updates: Partial<CartItemWithProduct>,
  ) => void;
  removeCartItem: (itemId: string) => void;
  clearCart: () => void;
  setLoading: (loading: boolean) => void;
  setUpdating: (updating: boolean) => void;
  setAdding: (adding: boolean) => void;

  // Computed values
  getCartSummary: () => {
    totalItems: number;
    totalPrice: number;
    itemCount: number;
  };
  getCartItemById: (itemId: string) => CartItemWithProduct | undefined;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cartItems: [],
      isLoading: false,
      isUpdating: false,
      isAdding: false,

      setCartItems: (items) => set({ cartItems: items }),

      addCartItem: (item) =>
        set((state) => {
          const existingItemIndex = state.cartItems.findIndex(
            (ci) => ci.product_id === item.product_id,
          );

          if (existingItemIndex >= 0) {
            // Update quantity if item exists
            const updatedItems = [...state.cartItems];
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity:
                updatedItems[existingItemIndex].quantity + item.quantity,
            };
            return { cartItems: updatedItems };
          }

          // Add new item
          return { cartItems: [...state.cartItems, item] };
        }),

      updateCartItem: (itemId, updates) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.id === itemId ? { ...item, ...updates } : item,
          ),
        })),

      removeCartItem: (itemId) =>
        set((state) => ({
          cartItems: state.cartItems.filter((item) => item.id !== itemId),
        })),

      clearCart: () => set({ cartItems: [] }),

      setLoading: (loading) => set({ isLoading: loading }),
      setUpdating: (updating) => set({ isUpdating: updating }),
      setAdding: (adding) => set({ isAdding: adding }),

      getCartSummary: () => {
        const { cartItems } = get();
        const totalItems = cartItems.reduce(
          (sum, item) => sum + item.quantity,
          0,
        );
        const totalPrice = cartItems.reduce((total, item) => {
          const price = item.products?.price || 0;
          return total + price * item.quantity;
        }, 0);

        return {
          totalItems,
          totalPrice,
          itemCount: cartItems.length,
        };
      },

      getCartItemById: (itemId) => {
        const { cartItems } = get();
        return cartItems.find((item) => item.id === itemId);
      },
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ cartItems: state.cartItems }),
    },
  ),
);

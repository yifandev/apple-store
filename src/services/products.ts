import { supabase } from "../lib/supabase";
import { Product, ProductWithCategory } from "../types";

/**
 * Fetch all products from Supabase
 */
export const fetchAllProducts = async (): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products:", error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching all products:", error);
    return [];
  }
};

/**
 * Fetch products with category information
 */
export const fetchProductsWithCategory = async (): Promise<
  ProductWithCategory[]
> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        categories (
          id,
          name,
          slug,
          image
        )
      `,
      )
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products with category:", error.message);
      return [];
    }

    return (data as ProductWithCategory[]) || [];
  } catch (error) {
    console.error("Error fetching products with category:", error);
    return [];
  }
};

/**
 * Fetch product by ID
 */
export const fetchProductById = async (id: string): Promise<Product | null> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching product by ID:", error.message);
      return null;
    }

    return data || null;
  } catch (error) {
    console.error("Error fetching product by ID:", error);
    return null;
  }
};

/**
 * Fetch product with category by ID
 */
export const fetchProductWithCategoryById = async (
  id: string,
): Promise<ProductWithCategory | null> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        categories (
          id,
          name,
          slug,
          image
        )
      `,
      )
      .eq("id", id)
      .single();

    if (error) {
      console.error(
        "Error fetching product with category by ID:",
        error.message,
      );
      return null;
    }

    return (data as ProductWithCategory) || null;
  } catch (error) {
    console.error("Error fetching product with category by ID:", error);
    return null;
  }
};

/**
 * Fetch products by category ID
 */
export const fetchProductsByCategory = async (
  categoryId: string,
): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching products by category:", error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching products by category:", error);
    return [];
  }
};

/**
 * Search products by name (case-insensitive)
 */
export const searchProducts = async (query: string): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error searching products:", error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error searching products:", error);
    return [];
  }
};

/**
 * Search products with category information
 */
export const searchProductsWithCategory = async (
  query: string,
): Promise<ProductWithCategory[]> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        *,
        categories (
          id,
          name,
          slug,
          image
        )
      `,
      )
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error searching products with category:", error.message);
      return [];
    }

    return (data as ProductWithCategory[]) || [];
  } catch (error) {
    console.error("Error searching products with category:", error);
    return [];
  }
};

/**
 * Search products by name and category
 */
export const searchProductsByCategory = async (
  query: string,
  categoryId: string,
): Promise<Product[]> => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category_id", categoryId)
      .eq("is_active", true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error searching products by category:", error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error searching products by category:", error);
    return [];
  }
};

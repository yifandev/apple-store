import { supabase } from "../lib/supabase";
import { Category } from "../types";

/**
 * Fetch all categories from Supabase
 */
export const fetchAllCategories = async (): Promise<Category[]> => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching categories:", error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error fetching all categories:", error);
    return [];
  }
};

/**
 * Fetch category by ID
 */
export const fetchCategoryById = async (
  id: string,
): Promise<Category | null> => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching category by ID:", error.message);
      return null;
    }

    return data || null;
  } catch (error) {
    console.error("Error fetching category by ID:", error);
    return null;
  }
};

/**
 * Fetch category by slug
 */
export const fetchCategoryBySlug = async (
  slug: string,
): Promise<Category | null> => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) {
      console.error("Error fetching category by slug:", error.message);
      return null;
    }

    return data || null;
  } catch (error) {
    console.error("Error fetching category by slug:", error);
    return null;
  }
};

/**
 * Search categories by name
 */
export const searchCategories = async (query: string): Promise<Category[]> => {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .ilike("name", `%${query}%`)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error searching categories:", error.message);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Error searching categories:", error);
    return [];
  }
};

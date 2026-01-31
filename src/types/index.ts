import { Database } from "./database.types";

// Basic Types dari Tables
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Cart = Database["public"]["Tables"]["carts"]["Row"];
export type CartItem = Database["public"]["Tables"]["cart_items"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type Address = Database["public"]["Tables"]["addresses"]["Row"];
export type Review = Database["public"]["Tables"]["reviews"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];

// Insert Types
export type CategoryInsert =
  Database["public"]["Tables"]["categories"]["Insert"];
export type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
export type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"];
export type CartInsert = Database["public"]["Tables"]["carts"]["Insert"];
export type CartItemInsert =
  Database["public"]["Tables"]["cart_items"]["Insert"];
export type OrderInsert = Database["public"]["Tables"]["orders"]["Insert"];
export type OrderItemInsert =
  Database["public"]["Tables"]["order_items"]["Insert"];
export type AddressInsert = Database["public"]["Tables"]["addresses"]["Insert"];
export type ReviewInsert = Database["public"]["Tables"]["reviews"]["Insert"];
export type PaymentInsert = Database["public"]["Tables"]["payments"]["Insert"];

// Update Types
export type CategoryUpdate =
  Database["public"]["Tables"]["categories"]["Update"];
export type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
export type CartUpdate = Database["public"]["Tables"]["carts"]["Update"];
export type CartItemUpdate =
  Database["public"]["Tables"]["cart_items"]["Update"];
export type OrderUpdate = Database["public"]["Tables"]["orders"]["Update"];
export type OrderItemUpdate =
  Database["public"]["Tables"]["order_items"]["Update"];
export type AddressUpdate = Database["public"]["Tables"]["addresses"]["Update"];
export type ReviewUpdate = Database["public"]["Tables"]["reviews"]["Update"];
export type PaymentUpdate = Database["public"]["Tables"]["payments"]["Update"];

// Composite Types dengan Relationships
export type ProductWithCategory = Product & {
  categories: Category;
};

export type ProductWithReviews = Product & {
  reviews: Review[];
  reviews_count?: number;
  average_rating?: number;
};

export type ReviewWithUser = Review & {
  profiles: Profile;
};

export type CartWithItems = Cart & {
  cart_items: (CartItem & {
    products: Product;
  })[];
};

export type CartItemWithProduct = CartItem & {
  products: Product;
};

export type OrderWithDetails = Order & {
  addresses: Address | null;
  order_items: (OrderItem & {
    products: Product;
  })[];
  payments?: Payment | null;
};

export type OrderWithAddress = Order & {
  addresses: Address | null;
  profiles: Profile;
};

export type OrderItemWithProduct = OrderItem & {
  products: Product;
};

export type AddressWithUser = Address & {
  profiles: Profile;
};

export type UserProfileWithAddresses = Profile & {
  addresses: Address[];
};

// Custom Utility Types
export type Variant = Record<string, string | number>;
export type ProductSpecs = Record<string, string | number | boolean>;

// API Response Types
export type ApiResponse<T> = {
  data: T;
  error: string | null;
  loading: boolean;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  error: string | null;
  loading: boolean;
};

// Filter Types
export type ProductFilter = {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  inStock?: boolean;
  isActive?: boolean;
  sortBy?: "name" | "price" | "rating" | "created_at";
  sortOrder?: "asc" | "desc";
};

export type OrderFilter = {
  userId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: "created_at" | "total" | "status";
  sortOrder?: "asc" | "desc";
};

// Form Types
export type CheckoutFormData = {
  addressId?: string;
  paymentMethod: string;
  saveAddress: boolean;
  newAddress?: Omit<AddressInsert, "user_id">;
};

export type UserRegistrationData = {
  email: string;
  password: string;
  full_name: string;
  username?: string;
  avatar_url?: string;
};

export type ProductFormData = Omit<
  ProductInsert,
  "id" | "created_at" | "updated_at"
>;
export type CategoryFormData = Omit<
  CategoryInsert,
  "id" | "created_at" | "updated_at"
>;

// Summary/Dashboard Types
export type DashboardStats = {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalUsers: number;
  pendingOrders: number;
  outOfStockProducts: number;
};

export type SalesOverTime = {
  date: string;
  revenue: number;
  orders: number;
};

// Enums (berdasarkan data status yang mungkin)
export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed";
export type PaymentProvider = "stripe" | "qris" | "bank_transfer";

// User Role Types
export type UserRole = "admin" | "customer";

// Helper Functions Types
export type ProductStockUpdate = {
  productId: string;
  quantity: number;
  operation: "increase" | "decrease";
};

export type CartOperation = {
  productId: string;
  quantity: number;
  cartId?: string;
};

// Custom Types untuk spesifik use cases
export type FeaturedProduct = Product & {
  categories: Category;
  isFeatured: boolean;
  discountPercentage?: number;
};

export type BestSellerProduct = Product & {
  totalSold: number;
  revenue: number;
};

// Type Guards
export const isProductWithCategory = (obj: any): obj is ProductWithCategory => {
  return obj && typeof obj === "object" && "categories" in obj;
};

export const isCartWithItems = (obj: any): obj is CartWithItems => {
  return (
    obj &&
    typeof obj === "object" &&
    "cart_items" in obj &&
    Array.isArray(obj.cart_items)
  );
};

export const isOrderWithDetails = (obj: any): obj is OrderWithDetails => {
  return (
    obj &&
    typeof obj === "object" &&
    "order_items" in obj &&
    Array.isArray(obj.order_items)
  );
};

// Type untuk API query parameters
export type QueryParams = Record<string, string | number | boolean | undefined>;

// Type untuk search functionality
export type SearchResult = {
  products: ProductWithCategory[];
  categories: Category[];
  totalResults: number;
};

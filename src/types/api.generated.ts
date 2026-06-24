/**
 * JerseyShop API Generated Types
 * Strictly mirrors the ASP.NET Core backend contract.
 */

// Generic API response envelopes
export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string | null;
  data: T;
}

export interface PagedResponse<T> {
  items: T[] | null;
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// Enums
export enum ProductSize {
  S = "S",
  M = "M",
  L = "L",
  XL = "XL",
  XXL = "XXL",
  XXXL = "XXXL",
}

export enum OrderStatus {
  Pending = 0,
  Approved = 1,
  Processing = 2,
  Shipped = 3,
  Delivered = 4,
  Cancelled = 5,
  Refunded = 6,
}

export enum PaymentStatus {
  Pending = 0,
  Paid = 1,
  Failed = 2,
  Refunded = 3,
}

// Category DTOs
export interface CategoryDto {
  id: string; // GUID
  name: string | null;
  slug: string | null;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
}

export interface CreateCategoryDto {
  name: string | null;
  slug: string | null;
  description: string | null;
  imageUrl: string | null;
}

export interface UpdateCategoryDto {
  name: string | null;
  slug: string | null;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
}

// Product DTOs
export interface ProductImageDto {
  id: string; // GUID
  imageUrl: string | null;
  isMain: boolean;
  displayOrder: number;
}

export interface ProductVariantDto {
  id: string; // GUID
  size: ProductSize;
  color: string | null;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  priceOverride: number | null;
  isActive: boolean;
}

export interface ProductDetailsDto {
  id: string; // GUID
  name: string | null;
  slug: string | null;
  sku: string | null;
  description: string | null;
  teamName: string | null;
  league: string | null;
  season: string | null;
  brand: string | null;
  basePrice: number;
  isActive: boolean;
  isFeatured: boolean;
  category: CategoryDto;
  variants: ProductVariantDto[] | null;
  images: ProductImageDto[] | null;
}

// Alias for convenience (ProductDto)
export type ProductDto = ProductDetailsDto;

export interface ProductListDto {
  id: string; // GUID
  name: string | null;
  slug: string | null;
  sku: string | null;
  teamName: string | null;
  league: string | null;
  season: string | null;
  brand: string | null;
  basePrice: number;
  lowestVariantPrice: number | null;
  mainImageUrl: string | null;
  categoryName: string | null;
  categoryId: string; // GUID
  isFeatured: boolean;
  hasDiscount: boolean;
}

export interface CreateProductVariantDto {
  size: ProductSize;
  color: string | null;
  stockQuantity: number;
  priceOverride: number | null;
  isActive: boolean;
}

export interface CreateProductImageDto {
  imageUrl: string | null;
  isMain: boolean;
  displayOrder: number;
}

export interface CreateProductDto {
  name: string | null;
  slug: string | null;
  sku: string | null;
  description: string | null;
  teamName: string | null;
  league: string | null;
  season: string | null;
  brand: string | null;
  basePrice: number;
  isFeatured: boolean;
  categoryId: string; // GUID
  variants: CreateProductVariantDto[] | null;
  images: CreateProductImageDto[] | null;
}

export interface UpdateProductVariantDto {
  id: string | null; // GUID
  size: ProductSize;
  color: string | null;
  stockQuantity: number;
  priceOverride: number | null;
  isActive: boolean;
}

export interface UpdateProductImageDto {
  id: string | null; // GUID
  imageUrl: string | null;
  isMain: boolean;
  displayOrder: number;
}

export interface UpdateProductDto {
  name: string | null;
  slug: string | null;
  sku: string | null;
  description: string | null;
  teamName: string | null;
  league: string | null;
  season: string | null;
  brand: string | null;
  basePrice: number;
  isActive: boolean;
  isFeatured: boolean;
  categoryId: string; // GUID
  variants: UpdateProductVariantDto[] | null;
  images: UpdateProductImageDto[] | null;
}

// Cart DTOs
export interface AddToCartDto {
  productVariantId: string; // GUID
  quantity: number;
}

export interface CartItemDto {
  id: string; // GUID
  product: ProductListDto;
  productVariant: ProductVariantDto;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  addedAt: string; // ISO DateTime
}

export interface UpdateCartItemDto {
  quantity: number;
}

// Order DTOs
export interface OrderShippingSnapshotDto {
  recipientName: string | null;
  phoneNumber: string | null;
  country: string | null;
  city: string | null;
  regionState: string | null;
  postalCode: string | null;
  street: string | null;
  houseNumber: string | null;
  apartment: string | null;
}

export interface OrderItemDto {
  id: string; // GUID
  productVariantId: string; // GUID
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productName: string | null;
  productSize: string | null; // string enum value representation or size string
  productImageUrl: string | null;
}

export interface OrderDto {
  id: string; // GUID
  orderDate: string; // ISO DateTime
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  shippingAddress: string | null;
  shippingCity: string | null;
  shippingCountry: string | null;
  deliveryPrice: number;
  shippingSnapshot: OrderShippingSnapshotDto;
  trackingNumber: string | null;
  notes: string | null;
  items: OrderItemDto[] | null;
}

export interface CreateOrderItemDto {
  productVariantId: string; // GUID
  quantity: number;
}

export interface CreateOrderDto {
  shippingAddressId: string | null; // GUID
  shippingAddress: string | null;
  shippingCity: string | null;
  shippingCountry: string | null;
  notes: string | null;
  items: CreateOrderItemDto[] | null;
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
}

export interface UpdatePaymentStatusDto {
  paymentStatus: PaymentStatus;
}

// Auth & User DTOs
export interface LoginDto {
  email: string | null;
  password: string | null;
}

export interface RegisterDto {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  password: string | null;
  confirmPassword: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

export interface ForgotPasswordDto {
  email: string | null;
}

export interface ResetPasswordDto {
  email: string | null;
  token: string | null;
  newPassword: string | null;
}

export interface RefreshTokenBodyDto {
  token: string | null;
}

export interface AuthResponseDto {
  userId: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  token: string | null;
  refreshToken: string | null;
  expiresAtUtc: string; // ISO DateTime
}

export interface UserProfileDto {
  id: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  avatarUrl: string | null;
}

export interface UpdateProfileDto {
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
}

export interface ChangePasswordDto {
  currentPassword: string | null;
  newPassword: string | null;
}

// Shipping Address DTOs
export interface ShippingAddressDto {
  id: string; // GUID
  country: string | null;
  city: string | null;
  regionState: string | null;
  postalCode: string | null;
  street: string | null;
  houseNumber: string | null;
  apartment: string | null;
  recipientName: string | null;
  phoneNumber: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShippingAddressDto {
  country: string | null;
  city: string | null;
  regionState: string | null;
  postalCode: string | null;
  street: string | null;
  houseNumber: string | null;
  apartment: string | null;
  recipientName: string | null;
  phoneNumber: string | null;
  isDefault: boolean;
}

export interface UpdateShippingAddressDto {
  country: string | null;
  city: string | null;
  regionState: string | null;
  postalCode: string | null;
  street: string | null;
  houseNumber: string | null;
  apartment: string | null;
  recipientName: string | null;
  phoneNumber: string | null;
  isDefault: boolean;
}

// Wishlist DTOs
export interface WishlistItemDto {
  id: string; // GUID
  product: ProductListDto;
  addedAt: string;
}

// Dashboard & Analytics DTOs
export interface FinancialStatsDto {
  totalRevenue: number;
  revenueThisMonth: number;
  averageOrderValue: number;
  growthPercentage: number;
}

export interface OrderStatsDto {
  totalOrders: number;
  pendingOrders: number;
  paidOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
}

export interface TopProductDto {
  productId: string; // GUID
  name: string | null;
  slug: string | null;
  unitsSold: number;
  revenueGenerated: number;
}

export interface LowStockProductDto {
  productId: string; // GUID
  name: string | null;
  variantId: string; // GUID
  size: string | null;
  color: string | null;
  stockQuantity: number;
}

export interface CustomerStatsDto {
  totalCustomers: number;
  newCustomersThisMonth: number;
}

export interface DashboardDto {
  financials: FinancialStatsDto;
  orders: OrderStatsDto;
  topProducts: TopProductDto[] | null;
  lowStockAlerts: LowStockProductDto[] | null;
  customers: CustomerStatsDto;
  calculatedAt: string;
}

// Payment DTOs
export interface CreateCheckoutSessionDto {
  orderId: string; // GUID
  successUrl: string | null;
  cancelUrl: string | null;
}

export interface PaymentSessionResultDto {
  sessionId: string | null;
  publishableKey: string | null;
  checkoutUrl: string | null;
}

// Controller Specific Requests
export interface AdminOrdersUpdateStatusRequest {
  status: OrderStatus;
}

export interface AdminOrdersCancelRequest {
  cancellationReason: string | null;
}

export interface AdminProductsToggleVisibilityRequest {
  isActive: boolean;
}

export interface AdminProductsUpdateStockRequest {
  variantId: string;
  newStockQuantity: number;
}

export interface AdminUsersChangeRoleRequest {
  role: string | null;
}

// Standard ASP.NET MVC Problem Details for Errors
export interface ProblemDetails {
  type: string | null;
  title: string | null;
  status: number | null;
  detail: string | null;
  instance: string | null;
  [key: string]: any; // Allows custom properties in validation errors
}

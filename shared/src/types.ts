// Shared TypeScript types for Liberty Electronics

export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SUCCESSFUL'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED';

export type InventoryMovementType =
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'ORDER_RESERVED'
  | 'ORDER_SOLD'
  | 'RETURN'
  | 'ADJUSTMENT';

export type CouponType = 'PERCENTAGE' | 'FIXED';

export interface UserDTO {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface AddressDTO {
  id: string;
  userId?: string;
  label?: string;
  street: string;
  landmark?: string | null;
  city: string;
  state: string;
  phone: string;
  isDefault: boolean;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductVariantDTO {
  id: string;
  productId: string;
  sku: string;
  title: string;
  price: number;
  compareAtPrice?: number | null;
  stockQuantity: number;
  attributes: Record<string, string>; // e.g. { color: 'Blue', storage: '128GB' }
}

export interface ProductImageDTO {
  id: string;
  url: string;
  altText?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductDTO {
  id: string;
  sku: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  description: string;
  categoryId: string;
  category?: CategoryDTO;
  brand: string;
  basePrice: number;
  compareAtPrice?: number | null;
  discountPercent?: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  specifications: Record<string, string>;
  tags: string[];
  images: ProductImageDTO[];
  variants: ProductVariantDTO[];
  rating?: number;
  reviewCount?: number;
  reviews?: ReviewDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  id: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product: ProductDTO;
  variant?: ProductVariantDTO | null;
}

export interface CartDTO {
  id: string;
  items: CartItemDTO[];
  subtotal: number;
  itemCount: number;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId?: string | null;
  title: string;
  variantTitle?: string | null;
  sku: string;
  brand: string;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId?: string | null;
  user?: UserDTO | null;
  status: OrderStatus;
  subtotal: number;
  discountTotal: number;
  shippingCost: number;
  totalAmount: number;
  currency: string;
  couponCode?: string | null;
  shippingAddress: AddressDTO;
  customerNotes?: string | null;
  estimatedDelivery?: string | null;
  items: OrderItemSnapshot[];
  payment?: PaymentDTO | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDTO {
  id: string;
  orderId: string;
  paymentReference: string;
  gatewayReference?: string | null;
  provider: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  paidAt?: string | null;
  createdAt: string;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  userId: string;
  user?: { firstName: string; lastName: string };
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface CouponDTO {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minOrderAmount?: number | null;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  perCustomerLimit: number;
  expiresAt?: string | null;
  isActive: boolean;
}

export interface DeliveryZoneDTO {
  id: string;
  name: string;
  states: string[];
  baseFee: number;
  estimatedDays: string;
  freeShippingThreshold?: number | null;
}

export interface BusinessSettingsDTO {
  businessName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  state: string;
  operatingHours: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
    tiktok?: string;
  };
  currency: string;
  currencySymbol: string;
  announcementBar: {
    enabled: boolean;
    text: string;
    link?: string;
  };
  deliveryZones: DeliveryZoneDTO[];
  paymentSettings: {
    zzipiEnabled: boolean;
    zzipiMerchantId?: string;
    sandboxMode: boolean;
  };
}

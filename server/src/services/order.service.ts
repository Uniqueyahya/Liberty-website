import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { generateOrderNumber } from '../utils/orderNumber';
import { zzipiPaymentProvider } from '../payments/zzipi.provider';
import { DEFAULT_BUSINESS_SETTINGS } from '../../../shared/src/constants';

export interface CreateOrderItemInput {
  productId: string;
  variantId?: string | null;
  quantity: number;
}

export interface CreateOrderInput {
  userId?: string | null;
  items: CreateOrderItemInput[];
  shippingAddress: {
    street: string;
    landmark?: string;
    city: string;
    state: string;
    phone: string;
    fullName: string;
    email: string;
  };
  couponCode?: string | null;
  customerNotes?: string | null;
  redirectUrl?: string;
}

export class OrderService {
  /**
   * Calculate order prices strictly on server
   */
  static async calculateOrder(items: CreateOrderItemInput[], state: string, couponCode?: string | null) {
    if (!items || items.length === 0) {
      throw new AppError('Order must contain at least one item', 400);
    }

    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { images: true, variants: true },
      });

      if (!product || !product.isActive) {
        throw new AppError(`Product not found or unavailable`, 404);
      }

      let unitPrice = product.basePrice;
      let variantTitle: string | null = null;
      let sku = product.sku;

      if (item.variantId) {
        const variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          throw new AppError(`Product variant not found`, 404);
        }
        if (variant.stockQuantity < item.quantity) {
          throw new AppError(`Insufficient stock for ${product.name} (${variant.title}). Available: ${variant.stockQuantity}`, 400);
        }
        unitPrice = variant.price;
        variantTitle = variant.title;
        sku = variant.sku;
      } else {
        if (product.stockQuantity < item.quantity) {
          throw new AppError(`Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`, 400);
        }
      }

      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      const primaryImg = product.images.find((i) => i.isPrimary) || product.images[0];

      validatedItems.push({
        productId: product.id,
        variantId: item.variantId || null,
        productSnapshot: JSON.stringify({
          title: product.name,
          sku,
          brand: product.brand,
          variantTitle,
          imageUrl: primaryImg?.url || null,
        }),
        unitPrice,
        quantity: item.quantity,
        totalPrice: itemTotal,
      });
    }

    // Resolve delivery fee from business settings
    let shippingCost = 3500; // default fallback
    let estimatedDays = '2 - 3 Business Days';
    let freeShippingThreshold: number | null = 60000;

    const settingsRecord = await prisma.businessSettings.findUnique({ where: { id: 'default' } });
    const settings = settingsRecord ? JSON.parse(settingsRecord.data) : DEFAULT_BUSINESS_SETTINGS;

    if (settings.deliveryZones && Array.isArray(settings.deliveryZones)) {
      const matchedZone = settings.deliveryZones.find((z: any) =>
        z.states.some((s: string) => s.toLowerCase() === state.trim().toLowerCase())
      );
      if (matchedZone) {
        shippingCost = matchedZone.baseFee;
        estimatedDays = matchedZone.estimatedDays;
        freeShippingThreshold = matchedZone.freeShippingThreshold || null;
      }
    }

    if (freeShippingThreshold && subtotal >= freeShippingThreshold) {
      shippingCost = 0;
    }

    // Resolve Coupon Discount
    let discountTotal = 0;
    let validCouponId: string | null = null;

    if (couponCode && couponCode.trim()) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });

      if (coupon && coupon.isActive) {
        const notExpired = !coupon.expiresAt || new Date(coupon.expiresAt) > new Date();
        const withinLimit = !coupon.usageLimit || coupon.usedCount < coupon.usageLimit;
        const meetsMinAmount = !coupon.minOrderAmount || subtotal >= coupon.minOrderAmount;

        if (notExpired && withinLimit && meetsMinAmount) {
          validCouponId = coupon.id;
          if (coupon.type === 'PERCENTAGE') {
            discountTotal = (subtotal * coupon.value) / 100;
            if (coupon.maxDiscount && discountTotal > coupon.maxDiscount) {
              discountTotal = coupon.maxDiscount;
            }
          } else {
            discountTotal = Math.min(coupon.value, subtotal);
          }
        }
      }
    }

    const totalAmount = Math.max(0, subtotal - discountTotal + shippingCost);

    return {
      subtotal,
      discountTotal,
      shippingCost,
      totalAmount,
      estimatedDelivery: estimatedDays,
      validatedItems,
      couponId: validCouponId,
    };
  }

  /**
   * Create an Order atomically with payment initiation
   */
  static async createOrder(input: CreateOrderInput) {
    const calc = await this.calculateOrder(
      input.items,
      input.shippingAddress.state,
      input.couponCode
    );

    const orderNumber = generateOrderNumber();

    return await prisma.$transaction(async (tx) => {
      // 1. Create order record
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: input.userId || null,
          status: 'PENDING',
          subtotal: calc.subtotal,
          discountTotal: calc.discountTotal,
          shippingCost: calc.shippingCost,
          totalAmount: calc.totalAmount,
          currency: 'NGN',
          couponCode: input.couponCode ? input.couponCode.toUpperCase() : null,
          shippingAddress: JSON.stringify(input.shippingAddress),
          customerNotes: input.customerNotes || null,
          estimatedDelivery: calc.estimatedDelivery,
          items: {
            create: calc.validatedItems.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              productSnapshot: item.productSnapshot,
              unitPrice: item.unitPrice,
              quantity: item.quantity,
              totalPrice: item.totalPrice,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // 2. Reserve / decrement inventory
      for (const item of input.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stockQuantity: { decrement: item.quantity } },
          });
        }
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { decrement: item.quantity } },
        });
      }

      // 3. Record coupon usage if coupon applied and user logged in
      if (calc.couponId && input.userId) {
        await tx.couponUsage.create({
          data: {
            couponId: calc.couponId,
            userId: input.userId,
            orderId: order.id,
          },
        });
        await tx.coupon.update({
          where: { id: calc.couponId },
          data: { usedCount: { increment: 1 } },
        });
      }

      // 4. Initiate Zzipi payment
      const paymentInit = await zzipiPaymentProvider.createPayment({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        currency: 'NGN',
        customer: {
          email: input.shippingAddress.email,
          firstName: input.shippingAddress.fullName.split(' ')[0] || 'Valued',
          lastName: input.shippingAddress.fullName.split(' ').slice(1).join(' ') || 'Customer',
          phone: input.shippingAddress.phone,
        },
        redirectUrl: input.redirectUrl || `${process.env.CLIENT_URL || 'http://localhost:5173'}/order-success?order=${order.orderNumber}`,
        metadata: {
          order_id: order.id,
          order_number: order.orderNumber,
        },
      });

      // 5. Create Payment record
      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          paymentReference: paymentInit.paymentReference,
          gatewayReference: paymentInit.gatewayReference || null,
          provider: 'ZZIPI',
          status: 'PENDING',
          amount: order.totalAmount,
          currency: 'NGN',
          metadata: JSON.stringify(paymentInit),
        },
      });

      return {
        order,
        payment,
        checkoutUrl: paymentInit.checkoutUrl,
      };
    });
  }

  /**
   * Finalize order status upon payment confirmation
   */
  static async confirmOrderPayment(paymentReference: string, gatewayRef?: string) {
    const payment = await prisma.payment.findUnique({
      where: { paymentReference },
      include: { order: true },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    if (payment.status === 'SUCCESSFUL') {
      return payment.order; // Idempotent return
    }

    return await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'SUCCESSFUL',
          gatewayReference: gatewayRef || payment.gatewayReference,
          paidAt: new Date(),
        },
      });

      const updatedOrder = await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: 'CONFIRMED',
        },
        include: {
          items: true,
          payment: true,
        },
      });

      return updatedOrder;
    });
  }
}

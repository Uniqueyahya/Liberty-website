import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { OrderService } from '../services/order.service';

const checkoutCalculateSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      variantId: z.string().nullable().optional(),
      quantity: z.number().int().min(1),
    })
  ),
  state: z.string().default('Lagos'),
  couponCode: z.string().nullable().optional(),
});

const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      variantId: z.string().nullable().optional(),
      quantity: z.number().int().min(1),
    })
  ),
  shippingAddress: z.object({
    fullName: z.string().min(1, 'Full name is required'),
    email: z.string().email('Valid email is required'),
    phone: z.string().min(8, 'Phone number is required'),
    street: z.string().min(1, 'Street address is required'),
    landmark: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
  }),
  couponCode: z.string().nullable().optional(),
  customerNotes: z.string().nullable().optional(),
  redirectUrl: z.string().optional(),
});

export class OrderController {
  /**
   * Recalculate totals, delivery fees, and discount for checkout preview
   */
  static async calculateCheckout(req: Request, res: Response, next: NextFunction) {
    try {
      const { items, state, couponCode } = checkoutCalculateSchema.parse(req.body);
      const calculation = await OrderService.calculateOrder(items, state, couponCode);

      res.json({
        success: true,
        data: calculation,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Create an order and initiate payment
   */
  static async createOrder(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = createOrderSchema.parse(req.body);

      const result = await OrderService.createOrder({
        userId: req.user?.id || null,
        items: data.items,
        shippingAddress: data.shippingAddress,
        couponCode: data.couponCode,
        customerNotes: data.customerNotes,
        redirectUrl: data.redirectUrl,
      });

      res.status(201).json({
        success: true,
        message: 'Order created successfully. Proceed to payment.',
        data: {
          order: {
            id: result.order.id,
            orderNumber: result.order.orderNumber,
            totalAmount: result.order.totalAmount,
            status: result.order.status,
          },
          payment: {
            paymentReference: result.payment.paymentReference,
            checkoutUrl: result.checkoutUrl,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get logged-in user's orders
   */
  static async getMyOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError('Unauthorized', 401);

      const orders = await prisma.order.findMany({
        where: { userId: req.user.id },
        include: {
          items: true,
          payment: {
            select: { paymentReference: true, status: true, amount: true, paidAt: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const formatted = orders.map((o) => ({
        ...o,
        shippingAddress: JSON.parse(o.shippingAddress),
        items: o.items.map((i) => ({
          ...i,
          productSnapshot: JSON.parse(i.productSnapshot),
        })),
      }));

      res.json({
        success: true,
        data: { orders: formatted },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Track order by Order Number and Phone/Email (Public lookup)
   */
  static async trackOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const orderNumber = (req.query.orderNumber as string)?.trim().toUpperCase();
      const contact = (req.query.contact as string)?.trim().toLowerCase();

      if (!orderNumber) {
        throw new AppError('Order number is required', 400);
      }

      const order = await prisma.order.findUnique({
        where: { orderNumber },
        include: {
          items: true,
          payment: {
            select: { paymentReference: true, status: true, amount: true, paidAt: true, provider: true },
          },
        },
      });

      if (!order) {
        throw new AppError('Order not found with the provided details', 404);
      }

      const address = JSON.parse(order.shippingAddress);

      // If contact (email or phone) is provided, verify it matches
      if (contact) {
        const emailMatch = address.email?.toLowerCase().includes(contact);
        const phoneMatch = address.phone?.replace(/[^0-9]/g, '').includes(contact.replace(/[^0-9]/g, ''));
        if (!emailMatch && !phoneMatch) {
          throw new AppError('Contact information does not match order records', 403);
        }
      }

      const formatted = {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        subtotal: order.subtotal,
        discountTotal: order.discountTotal,
        shippingCost: order.shippingCost,
        totalAmount: order.totalAmount,
        currency: order.currency,
        estimatedDelivery: order.estimatedDelivery,
        shippingAddress: address,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        payment: order.payment,
        items: order.items.map((i) => ({
          id: i.id,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
          totalPrice: i.totalPrice,
          productSnapshot: JSON.parse(i.productSnapshot),
        })),
      };

      res.json({
        success: true,
        data: { order: formatted },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Validate a coupon code against current cart
   */
  static async validateCoupon(req: Request, res: Response, next: NextFunction) {
    try {
      const code = (req.query.code as string || req.body.code)?.trim().toUpperCase();
      const subtotal = Number(req.query.subtotal || req.body.subtotal || 0);

      if (!code) throw new AppError('Coupon code is required', 400);

      const coupon = await prisma.coupon.findUnique({ where: { code } });

      if (!coupon || !coupon.isActive) {
        throw new AppError('Invalid or inactive coupon code', 400);
      }

      if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
        throw new AppError('This coupon code has expired', 400);
      }

      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        throw new AppError('This coupon usage limit has been reached', 400);
      }

      if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
        throw new AppError(`Minimum order amount of ₦${coupon.minOrderAmount.toLocaleString()} required for this coupon`, 400);
      }

      let discount = 0;
      if (coupon.type === 'PERCENTAGE') {
        discount = (subtotal * coupon.value) / 100;
        if (coupon.maxDiscount && discount > coupon.maxDiscount) {
          discount = coupon.maxDiscount;
        }
      } else {
        discount = Math.min(coupon.value, subtotal);
      }

      res.json({
        success: true,
        message: 'Coupon applied successfully!',
        data: {
          code: coupon.code,
          type: coupon.type,
          value: coupon.value,
          discountAmount: discount,
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

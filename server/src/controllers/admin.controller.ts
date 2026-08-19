import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { logAdminAction } from '../middleware/auditLogger';
import { InventoryService } from '../services/inventory.service';

export class AdminController {
  /**
   * Comprehensive Dashboard Metrics
   */
  static async getDashboardStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Total Sales & Order Counts
      const allOrders = await prisma.order.findMany({
        select: { totalAmount: true, status: true, createdAt: true },
      });

      const successfulOrders = allOrders.filter(
        (o) => !['CANCELLED', 'REFUNDED'].includes(o.status)
      );

      const totalRevenue = successfulOrders.reduce((sum, o) => sum + o.totalAmount, 0);

      const todayRevenue = successfulOrders
        .filter((o) => new Date(o.createdAt) >= startOfToday)
        .reduce((sum, o) => sum + o.totalAmount, 0);

      const monthRevenue = successfulOrders
        .filter((o) => new Date(o.createdAt) >= startOfMonth)
        .reduce((sum, o) => sum + o.totalAmount, 0);

      const totalOrders = allOrders.length;
      const pendingOrders = allOrders.filter((o) => o.status === 'PENDING').length;
      const processingOrders = allOrders.filter((o) => ['CONFIRMED', 'PROCESSING'].includes(o.status)).length;
      const completedOrders = allOrders.filter((o) => o.status === 'DELIVERED').length;
      const cancelledOrders = allOrders.filter((o) => o.status === 'CANCELLED').length;

      const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
      const totalProducts = await prisma.product.count();

      // Low stock count
      const allProductsWithStock = await prisma.product.findMany({
        select: { stockQuantity: true, lowStockThreshold: true },
      });
      const lowStockCount = allProductsWithStock.filter((p) => p.stockQuantity <= p.lowStockThreshold).length;

      // Recent 6 orders
      const recentOrders = await prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          payment: { select: { status: true, provider: true } },
        },
      });

      const formattedRecentOrders = recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customer: JSON.parse(o.shippingAddress)?.fullName || 'Guest Customer',
        status: o.status,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt,
        paymentStatus: o.payment?.status || 'PENDING',
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
      }));

      // Top Selling Products
      const topSelling = await prisma.product.findMany({
        where: { isActive: true },
        orderBy: { isBestSeller: 'desc' },
        take: 5,
        include: {
          category: { select: { name: true } },
          images: { where: { isPrimary: true }, take: 1 },
        },
      });

      // Categories Breakdown
      const categories = await prisma.category.findMany({
        where: { isActive: true },
        include: { _count: { select: { products: true } } },
      });

      res.json({
        success: true,
        data: {
          metrics: {
            totalRevenue,
            todayRevenue,
            monthRevenue,
            totalOrders,
            pendingOrders,
            processingOrders,
            completedOrders,
            cancelledOrders,
            totalCustomers,
            totalProducts,
            lowStockCount,
          },
          recentOrders: formattedRecentOrders,
          topProducts: topSelling,
          categoriesBreakdown: categories.map((c) => ({
            name: c.name,
            count: c._count.products,
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Manage Products (List, Create, Update, Delete)
   */
  static async getAllProducts(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const search = (req.query.search as string)?.trim();
      const categoryId = req.query.categoryId as string;

      const where: any = {};
      if (categoryId && categoryId !== 'all') where.categoryId = categoryId;
      if (search) {
        where.OR = [
          { name: { contains: search } },
          { sku: { contains: search } },
          { brand: { contains: search } },
        ];
      }

      const products = await prisma.product.findMany({
        where,
        include: {
          category: true,
          images: { orderBy: { displayOrder: 'asc' } },
          variants: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({
        success: true,
        data: {
          products: products.map((p) => ({
            ...p,
            specifications: JSON.parse(p.specifications || '{}'),
            tags: JSON.parse(p.tags || '[]'),
            variants: p.variants.map((v) => ({
              ...v,
              attributes: JSON.parse(v.attributes || '{}'),
            })),
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async createProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const {
        name,
        sku,
        description,
        shortDescription,
        categoryId,
        brand = 'Liberty',
        basePrice,
        compareAtPrice,
        discountPercent,
        stockQuantity = 0,
        lowStockThreshold = 5,
        isFeatured = false,
        isBestSeller = false,
        isNewArrival = false,
        specifications = {},
        tags = [],
        images = [],
        variants = [],
      } = req.body;

      if (!name || !sku || !categoryId || basePrice === undefined) {
        throw new AppError('Name, SKU, category, and base price are required', 400);
      }

      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') + `-${Math.random().toString(36).substring(2, 6)}`;

      const product = await prisma.$transaction(async (tx) => {
        const created = await tx.product.create({
          data: {
            name: name.trim(),
            sku: sku.trim().toUpperCase(),
            slug,
            description: description || '',
            shortDescription: shortDescription || null,
            categoryId,
            brand: brand.trim(),
            basePrice: Number(basePrice),
            compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
            discountPercent: discountPercent ? Number(discountPercent) : 0,
            stockQuantity: Number(stockQuantity),
            lowStockThreshold: Number(lowStockThreshold),
            isFeatured: Boolean(isFeatured),
            isBestSeller: Boolean(isBestSeller),
            isNewArrival: Boolean(isNewArrival),
            specifications: JSON.stringify(specifications),
            tags: JSON.stringify(tags),
            images: {
              create: images.map((img: any, idx: number) => ({
                url: img.url,
                altText: img.altText || name,
                isPrimary: idx === 0 || img.isPrimary,
                displayOrder: idx,
              })),
            },
            variants: {
              create: variants.map((v: any) => ({
                sku: v.sku.toUpperCase(),
                title: v.title,
                price: Number(v.price),
                compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
                stockQuantity: Number(v.stockQuantity || 0),
                attributes: JSON.stringify(v.attributes || {}),
              })),
            },
          },
          include: { images: true, variants: true },
        });

        // Initialize inventory tracker
        await tx.inventory.create({
          data: {
            productId: created.id,
            currentStock: created.stockQuantity,
            lowStockThreshold: created.lowStockThreshold,
          },
        });

        return created;
      });

      await logAdminAction(req, 'PRODUCT_CREATED', 'PRODUCT', product.id, { name: product.name, sku: product.sku });

      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: { product },
      });
    } catch (err) {
      next(err);
    }
  }

  static async updateProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const {
        name,
        sku,
        description,
        shortDescription,
        categoryId,
        brand,
        basePrice,
        compareAtPrice,
        discountPercent,
        stockQuantity,
        lowStockThreshold,
        isFeatured,
        isBestSeller,
        isNewArrival,
        isActive,
        specifications,
        tags,
      } = req.body;

      const product = await prisma.product.update({
        where: { id },
        data: {
          name: name ? name.trim() : undefined,
          sku: sku ? sku.trim().toUpperCase() : undefined,
          description: description !== undefined ? description : undefined,
          shortDescription: shortDescription !== undefined ? shortDescription : undefined,
          categoryId: categoryId || undefined,
          brand: brand ? brand.trim() : undefined,
          basePrice: basePrice !== undefined ? Number(basePrice) : undefined,
          compareAtPrice: compareAtPrice !== undefined ? (compareAtPrice ? Number(compareAtPrice) : null) : undefined,
          discountPercent: discountPercent !== undefined ? Number(discountPercent) : undefined,
          stockQuantity: stockQuantity !== undefined ? Number(stockQuantity) : undefined,
          lowStockThreshold: lowStockThreshold !== undefined ? Number(lowStockThreshold) : undefined,
          isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : undefined,
          isBestSeller: isBestSeller !== undefined ? Boolean(isBestSeller) : undefined,
          isNewArrival: isNewArrival !== undefined ? Boolean(isNewArrival) : undefined,
          isActive: isActive !== undefined ? Boolean(isActive) : undefined,
          specifications: specifications ? JSON.stringify(specifications) : undefined,
          tags: tags ? JSON.stringify(tags) : undefined,
        },
      });

      await logAdminAction(req, 'PRODUCT_UPDATED', 'PRODUCT', product.id, { name: product.name });

      res.json({
        success: true,
        message: 'Product updated successfully',
        data: { product },
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteProduct(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await prisma.product.delete({ where: { id } });
      await logAdminAction(req, 'PRODUCT_DELETED', 'PRODUCT', id);

      res.json({
        success: true,
        message: 'Product deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Manage Orders (List, Search, Update Status, Details)
   */
  static async getAllOrders(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const status = req.query.status as string;
      const search = (req.query.search as string)?.trim();

      const where: any = {};
      if (status && status !== 'all') where.status = status;
      if (search) {
        where.OR = [
          { orderNumber: { contains: search } },
          { shippingAddress: { contains: search } },
        ];
      }

      const orders = await prisma.order.findMany({
        where,
        include: {
          items: true,
          payment: true,
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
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

  static async updateOrderStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;

      if (!status) throw new AppError('Status is required', 400);

      const order = await prisma.order.update({
        where: { id },
        data: {
          status,
          customerNotes: notes !== undefined ? notes : undefined,
        },
      });

      await logAdminAction(req, 'ORDER_STATUS_CHANGED', 'ORDER', id, { newStatus: status });

      res.json({
        success: true,
        message: `Order status updated to ${status}`,
        data: { order },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Inventory adjustments & overview
   */
  static async getInventory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const overview = await InventoryService.getInventoryOverview();
      res.json({
        success: true,
        data: overview,
      });
    } catch (err) {
      next(err);
    }
  }

  static async adjustStock(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { productId, variantId, quantityChange, type, reason } = req.body;

      if (!productId || quantityChange === undefined) {
        throw new AppError('Product ID and quantityChange are required', 400);
      }

      const result = await InventoryService.adjustStock({
        productId,
        variantId,
        quantityChange: Number(quantityChange),
        type: type || 'ADJUSTMENT',
        reason: reason || 'Manual Admin Stock Adjustment',
        createdBy: req.user?.id,
      });

      await logAdminAction(req, 'STOCK_ADJUSTED', 'PRODUCT', productId, {
        quantityChange,
        type,
        reason,
      });

      res.json({
        success: true,
        message: 'Stock adjusted successfully',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Customer list
   */
  static async getCustomers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const customers = await prisma.user.findMany({
        where: { role: 'CUSTOMER' },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          isActive: true,
          createdAt: true,
          _count: { select: { orders: true } },
          orders: { select: { totalAmount: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      const formatted = customers.map((c) => ({
        id: c.id,
        email: c.email,
        name: `${c.firstName} ${c.lastName}`,
        phone: c.phone,
        isActive: c.isActive,
        createdAt: c.createdAt,
        orderCount: c._count.orders,
        totalSpent: c.orders.reduce((sum, o) => sum + o.totalAmount, 0),
      }));

      res.json({
        success: true,
        data: { customers: formatted },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Reviews Management
   */
  static async getReviews(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const reviews = await prisma.review.findMany({
        include: {
          product: { select: { id: true, name: true, sku: true } },
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      res.json({
        success: true,
        data: { reviews },
      });
    } catch (err) {
      next(err);
    }
  }

  static async toggleReviewApproval(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const review = await prisma.review.findUnique({ where: { id } });
      if (!review) throw new AppError('Review not found', 404);

      const updated = await prisma.review.update({
        where: { id },
        data: { isApproved: !review.isApproved },
      });

      res.json({
        success: true,
        message: `Review ${updated.isApproved ? 'approved' : 'hidden'}`,
        data: { review: updated },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Coupons Management
   */
  static async getCoupons(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const coupons = await prisma.coupon.findMany({
        orderBy: { createdAt: 'desc' },
      });
      res.json({ success: true, data: { coupons } });
    } catch (err) {
      next(err);
    }
  }

  static async createCoupon(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { code, type, value, minOrderAmount, maxDiscount, usageLimit, expiresAt } = req.body;

      if (!code || !value) {
        throw new AppError('Coupon code and value are required', 400);
      }

      const coupon = await prisma.coupon.create({
        data: {
          code: code.trim().toUpperCase(),
          type: type || 'PERCENTAGE',
          value: Number(value),
          minOrderAmount: minOrderAmount ? Number(minOrderAmount) : null,
          maxDiscount: maxDiscount ? Number(maxDiscount) : null,
          usageLimit: usageLimit ? Number(usageLimit) : null,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        },
      });

      await logAdminAction(req, 'COUPON_CREATED', 'COUPON', coupon.id, { code: coupon.code });

      res.status(201).json({
        success: true,
        message: 'Coupon created successfully',
        data: { coupon },
      });
    } catch (err) {
      next(err);
    }
  }

  static async deleteCoupon(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await prisma.coupon.delete({ where: { id } });
      res.json({ success: true, message: 'Coupon deleted' });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Audit Logs
   */
  static async getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const logs = await prisma.auditLog.findMany({
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });

      res.json({
        success: true,
        data: {
          logs: logs.map((l) => ({
            ...l,
            details: JSON.parse(l.details || '{}'),
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

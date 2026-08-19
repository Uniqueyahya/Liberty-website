import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';

export class CartController {
  private static async getOrCreateCart(userId?: string, sessionId?: string) {
    if (userId) {
      let cart = await prisma.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: {
                include: { images: { orderBy: { displayOrder: 'asc' } } },
              },
              variant: true,
            },
          },
        },
      });

      if (!cart) {
        cart = await prisma.cart.create({
          data: { userId },
          include: {
            items: {
              include: {
                product: {
                  include: { images: { orderBy: { displayOrder: 'asc' } } },
                },
                variant: true,
              },
            },
          },
        });
      }
      return cart;
    }

    if (sessionId) {
      let cart = await prisma.cart.findUnique({
        where: { sessionId },
        include: {
          items: {
            include: {
              product: {
                include: { images: { orderBy: { displayOrder: 'asc' } } },
              },
              variant: true,
            },
          },
        },
      });

      if (!cart) {
        cart = await prisma.cart.create({
          data: { sessionId },
          include: {
            items: {
              include: {
                product: {
                  include: { images: { orderBy: { displayOrder: 'asc' } } },
                },
                variant: true,
              },
            },
          },
        });
      }
      return cart;
    }

    throw new AppError('Either user authentication or session ID is required', 400);
  }

  static async getCart(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const sessionId = (req.headers['x-session-id'] as string) || (req.query.sessionId as string);
      const cart = await CartController.getOrCreateCart(req.user?.id, sessionId);

      let subtotal = 0;
      let itemCount = 0;

      const items = cart.items.map((item) => {
        const unitPrice = item.variant ? item.variant.price : item.product.basePrice;
        const total = unitPrice * item.quantity;
        subtotal += total;
        itemCount += item.quantity;

        return {
          id: item.id,
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice,
          totalPrice: total,
          product: {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
            brand: item.product.brand,
            sku: item.product.sku,
            basePrice: item.product.basePrice,
            stockQuantity: item.product.stockQuantity,
            images: item.product.images,
          },
          variant: item.variant
            ? {
                id: item.variant.id,
                title: item.variant.title,
                sku: item.variant.sku,
                price: item.variant.price,
                stockQuantity: item.variant.stockQuantity,
              }
            : null,
        };
      });

      res.json({
        success: true,
        data: {
          cart: {
            id: cart.id,
            items,
            subtotal,
            itemCount,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }

  static async addItem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const sessionId = (req.headers['x-session-id'] as string) || (req.body.sessionId as string);
      const { productId, variantId, quantity = 1 } = req.body;

      if (!productId) throw new AppError('Product ID is required', 400);
      if (quantity < 1) throw new AppError('Quantity must be at least 1', 400);

      const product = await prisma.product.findUnique({
        where: { id: productId },
        include: { variants: true },
      });

      if (!product || !product.isActive) {
        throw new AppError('Product not found or unavailable', 404);
      }

      // Check stock
      let availableStock = product.stockQuantity;
      if (variantId) {
        const variant = product.variants.find((v) => v.id === variantId);
        if (!variant) throw new AppError('Product variant not found', 404);
        availableStock = variant.stockQuantity;
      }

      if (availableStock < quantity) {
        throw new AppError(`Only ${availableStock} items available in stock`, 400);
      }

      const cart = await CartController.getOrCreateCart(req.user?.id, sessionId);

      // Check if already in cart
      const existingItem = await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId,
          variantId: variantId || null,
        },
      });

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > availableStock) {
          throw new AppError(`Cannot add more than available stock (${availableStock})`, 400);
        }

        await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: newQuantity },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId,
            variantId: variantId || null,
            quantity,
          },
        });
      }

      return CartController.getCart(req, res, next);
    } catch (err) {
      next(err);
    }
  }

  static async updateItemQuantity(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { quantity } = req.body;

      if (quantity < 1) {
        await prisma.cartItem.delete({ where: { id } });
        return CartController.getCart(req, res, next);
      }

      const item = await prisma.cartItem.findUnique({
        where: { id },
        include: { product: true, variant: true },
      });

      if (!item) throw new AppError('Cart item not found', 404);

      const availableStock = item.variant ? item.variant.stockQuantity : item.product.stockQuantity;
      if (quantity > availableStock) {
        throw new AppError(`Cannot exceed available stock of ${availableStock}`, 400);
      }

      await prisma.cartItem.update({
        where: { id },
        data: { quantity },
      });

      return CartController.getCart(req, res, next);
    } catch (err) {
      next(err);
    }
  }

  static async removeItem(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await prisma.cartItem.delete({ where: { id } });
      return CartController.getCart(req, res, next);
    } catch (err) {
      next(err);
    }
  }

  static async clearCart(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const sessionId = (req.headers['x-session-id'] as string) || (req.query.sessionId as string);
      const cart = await CartController.getOrCreateCart(req.user?.id, sessionId);

      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

      res.json({
        success: true,
        message: 'Cart cleared',
        data: { cart: { id: cart.id, items: [], subtotal: 0, itemCount: 0 } },
      });
    } catch (err) {
      next(err);
    }
  }
}

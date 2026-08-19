import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';

export class InventoryService {
  /**
   * Adjust inventory with audit trail movement record
   */
  static async adjustStock(params: {
    productId: string;
    variantId?: string | null;
    quantityChange: number; // positive = add, negative = deduct
    type: 'STOCK_IN' | 'STOCK_OUT' | 'ORDER_RESERVED' | 'ORDER_SOLD' | 'RETURN' | 'ADJUSTMENT';
    reason: string;
    referenceId?: string;
    createdBy?: string;
  }) {
    const { productId, variantId, quantityChange, type, reason, referenceId, createdBy } = params;

    return await prisma.$transaction(async (tx) => {
      // Find or create inventory row
      let inventory = await tx.inventory.findFirst({
        where: {
          productId,
          variantId: variantId || null,
        },
      });

      if (!inventory) {
        // Find current product/variant stock
        const initialStock = variantId
          ? (await tx.productVariant.findUnique({ where: { id: variantId } }))?.stockQuantity || 0
          : (await tx.product.findUnique({ where: { id: productId } }))?.stockQuantity || 0;

        inventory = await tx.inventory.create({
          data: {
            productId,
            variantId: variantId || null,
            currentStock: initialStock,
            reservedStock: 0,
            lowStockThreshold: 5,
          },
        });
      }

      const newStock = inventory.currentStock + quantityChange;
      if (newStock < 0) {
        throw new AppError(`Insufficient stock. Current: ${inventory.currentStock}, Requested: ${Math.abs(quantityChange)}`, 400);
      }

      // Update Inventory
      const updatedInventory = await tx.inventory.update({
        where: { id: inventory.id },
        data: {
          currentStock: newStock,
        },
      });

      // Update master product or variant table
      if (variantId) {
        await tx.productVariant.update({
          where: { id: variantId },
          data: { stockQuantity: newStock },
        });

        // Recalculate total product stock across variants
        const allVariants = await tx.productVariant.findMany({
          where: { productId },
        });
        const totalVariantStock = allVariants.reduce((sum, v) => sum + (v.id === variantId ? newStock : v.stockQuantity), 0);
        await tx.product.update({
          where: { id: productId },
          data: { stockQuantity: totalVariantStock },
        });
      } else {
        await tx.product.update({
          where: { id: productId },
          data: { stockQuantity: newStock },
        });
      }

      // Record movement
      await tx.inventoryMovement.create({
        data: {
          inventoryId: inventory.id,
          type,
          quantity: quantityChange,
          reason,
          referenceId,
          createdBy,
        },
      });

      return updatedInventory;
    });
  }

  /**
   * Get all products with stock status and low stock alerts
   */
  static async getInventoryOverview() {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        variants: true,
        inventories: {
          include: {
            movements: {
              orderBy: { createdAt: 'desc' },
              take: 5,
            },
          },
        },
      },
      orderBy: { stockQuantity: 'asc' },
    });

    const lowStockItems = products.filter(
      (p) => p.stockQuantity <= p.lowStockThreshold
    );

    return {
      totalProducts: products.length,
      lowStockCount: lowStockItems.length,
      outOfStockCount: products.filter((p) => p.stockQuantity === 0).length,
      products,
      lowStockItems,
    };
  }
}

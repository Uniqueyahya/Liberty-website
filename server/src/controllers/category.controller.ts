import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import { logAdminAction } from '../middleware/auditLogger';

export class CategoryController {
  /**
   * Get all active categories with product counts
   */
  static async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await prisma.category.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        include: {
          _count: {
            select: { products: { where: { isActive: true } } },
          },
        },
      });

      const formatted = categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        image: c.image,
        displayOrder: c.displayOrder,
        isActive: c.isActive,
        productCount: c._count.products,
      }));

      res.json({
        success: true,
        data: { categories: formatted },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Create category (Admin)
   */
  static async createCategory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { name, slug, description, image, displayOrder } = req.body;
      if (!name) throw new AppError('Category name is required', 400);

      const generatedSlug = slug
        ? slug.toLowerCase().trim()
        : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      const existing = await prisma.category.findUnique({ where: { slug: generatedSlug } });
      if (existing) throw new AppError('Category with this slug already exists', 400);

      const category = await prisma.category.create({
        data: {
          name: name.trim(),
          slug: generatedSlug,
          description: description?.trim() || null,
          image: image?.trim() || null,
          displayOrder: displayOrder ? parseInt(displayOrder) : 0,
        },
      });

      await logAdminAction(req, 'CATEGORY_CREATED', 'CATEGORY', category.id, { name: category.name });

      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: { category },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update category (Admin)
   */
  static async updateCategory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { name, slug, description, image, displayOrder, isActive } = req.body;

      const category = await prisma.category.update({
        where: { id },
        data: {
          name: name ? name.trim() : undefined,
          slug: slug ? slug.trim().toLowerCase() : undefined,
          description: description !== undefined ? description : undefined,
          image: image !== undefined ? image : undefined,
          displayOrder: displayOrder !== undefined ? parseInt(displayOrder) : undefined,
          isActive: isActive !== undefined ? Boolean(isActive) : undefined,
        },
      });

      await logAdminAction(req, 'CATEGORY_UPDATED', 'CATEGORY', category.id, { name: category.name });

      res.json({
        success: true,
        message: 'Category updated successfully',
        data: { category },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Delete category (Admin)
   */
  static async deleteCategory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      // Check if products exist in category
      const productCount = await prisma.product.count({ where: { categoryId: id } });
      if (productCount > 0) {
        throw new AppError(`Cannot delete category because it contains ${productCount} products. Move or delete them first.`, 400);
      }

      await prisma.category.delete({ where: { id } });
      await logAdminAction(req, 'CATEGORY_DELETED', 'CATEGORY', id);

      res.json({
        success: true,
        message: 'Category deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  }
}

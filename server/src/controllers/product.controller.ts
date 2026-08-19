import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';

export class ProductController {
  /**
   * List products with pagination, search, category, brand, price filters, and sorting
   */
  static async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 12;
      const search = (req.query.search as string)?.trim();
      const categorySlug = req.query.category as string;
      const brand = req.query.brand as string;
      const minPrice = req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined;
      const maxPrice = req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined;
      const inStockOnly = req.query.inStock === 'true';
      const featured = req.query.featured === 'true';
      const bestSeller = req.query.bestSeller === 'true';
      const newArrival = req.query.newArrival === 'true';
      const dealsOnly = req.query.deals === 'true';
      const sort = (req.query.sort as string) || 'newest';

      const where: any = { isActive: true };

      if (categorySlug && categorySlug !== 'all') {
        const cat = await prisma.category.findUnique({ where: { slug: categorySlug } });
        if (cat) {
          where.categoryId = cat.id;
        }
      }

      if (brand && brand !== 'all') {
        where.brand = brand;
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        where.basePrice = {};
        if (minPrice !== undefined) where.basePrice.gte = minPrice;
        if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
      }

      if (inStockOnly) {
        where.stockQuantity = { gt: 0 };
      }

      if (featured) where.isFeatured = true;
      if (bestSeller) where.isBestSeller = true;
      if (newArrival) where.isNewArrival = true;
      if (dealsOnly) where.discountPercent = { gt: 0 };

      if (search) {
        where.OR = [
          { name: { contains: search } },
          { description: { contains: search } },
          { brand: { contains: search } },
          { sku: { contains: search } },
        ];
      }

      let orderBy: any = { createdAt: 'desc' };
      if (sort === 'price-asc') orderBy = { basePrice: 'asc' };
      if (sort === 'price-desc') orderBy = { basePrice: 'desc' };
      if (sort === 'popular' || sort === 'best-seller') orderBy = { isBestSeller: 'desc' };
      if (sort === 'rating') orderBy = { createdAt: 'desc' }; // or aggregate reviews

      const total = await prisma.product.count({ where });
      const products = await prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          images: { orderBy: { displayOrder: 'asc' } },
          variants: { orderBy: { price: 'asc' } },
          reviews: { where: { isApproved: true }, select: { rating: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
      });

      const formattedProducts = products.map((p) => {
        const totalRating = p.reviews.reduce((sum, r) => sum + r.rating, 0);
        const avgRating = p.reviews.length > 0 ? totalRating / p.reviews.length : 5.0;

        return {
          ...p,
          specifications: JSON.parse(p.specifications || '{}'),
          tags: JSON.parse(p.tags || '[]'),
          rating: Number(avgRating.toFixed(1)),
          reviewCount: p.reviews.length,
          reviews: undefined,
        };
      });

      res.json({
        success: true,
        data: {
          products: formattedProducts,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Fast autocomplete search suggestions
   */
  static async searchSuggestions(req: Request, res: Response, next: NextFunction) {
    try {
      const q = (req.query.q as string)?.trim();
      if (!q || q.length < 2) {
        res.json({ success: true, data: { suggestions: [] } });
        return;
      }

      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: q } },
            { brand: { contains: q } },
            { sku: { contains: q } },
          ],
        },
        select: {
          id: true,
          name: true,
          slug: true,
          brand: true,
          basePrice: true,
          images: { where: { isPrimary: true }, take: 1, select: { url: true } },
        },
        take: 6,
      });

      const categories = await prisma.category.findMany({
        where: {
          isActive: true,
          name: { contains: q },
        },
        select: { id: true, name: true, slug: true },
        take: 3,
      });

      res.json({
        success: true,
        data: {
          products,
          categories,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get single product by slug with full details, variants, images, approved reviews, and related items
   */
  static async getProductBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;

      const product = await prisma.product.findUnique({
        where: { slug },
        include: {
          category: true,
          images: { orderBy: { displayOrder: 'asc' } },
          variants: true,
          reviews: {
            where: { isApproved: true },
            include: { user: { select: { firstName: true, lastName: true } } },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!product || !product.isActive) {
        throw new AppError('Product not found', 404);
      }

      // Related products in same category
      const related = await prisma.product.findMany({
        where: {
          categoryId: product.categoryId,
          id: { not: product.id },
          isActive: true,
        },
        include: {
          images: { orderBy: { displayOrder: 'asc' } },
          category: true,
        },
        take: 4,
      });

      const totalRating = product.reviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = product.reviews.length > 0 ? totalRating / product.reviews.length : 5.0;

      const formatted = {
        ...product,
        specifications: JSON.parse(product.specifications || '{}'),
        tags: JSON.parse(product.tags || '[]'),
        variants: product.variants.map((v) => ({
          ...v,
          attributes: JSON.parse(v.attributes || '{}'),
        })),
        rating: Number(avgRating.toFixed(1)),
        reviewCount: product.reviews.length,
        relatedProducts: related.map((r) => ({
          ...r,
          specifications: JSON.parse(r.specifications || '{}'),
          tags: JSON.parse(r.tags || '[]'),
        })),
      };

      res.json({
        success: true,
        data: { product: formatted },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Add a review for a product
   */
  static async addReview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) throw new AppError('Authentication required', 401);
      const { productId } = req.params;
      const { rating, title, comment } = req.body;

      if (!rating || rating < 1 || rating > 5) {
        throw new AppError('Rating must be between 1 and 5', 400);
      }

      const review = await prisma.review.create({
        data: {
          productId,
          userId: req.user.id,
          rating: Number(rating),
          title: title?.trim() || 'Review',
          comment: comment?.trim() || '',
          isApproved: true, // auto-approve or can be queued
        },
      });

      res.status(201).json({
        success: true,
        message: 'Review submitted successfully. Thank you for your feedback!',
        data: { review },
      });
    } catch (err) {
      next(err);
    }
  }
}

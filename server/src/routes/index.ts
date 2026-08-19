import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { AuthController } from '../controllers/auth.controller';
import { ProductController } from '../controllers/product.controller';
import { CategoryController } from '../controllers/category.controller';
import { CartController } from '../controllers/cart.controller';
import { OrderController } from '../controllers/order.controller';
import { PaymentController } from '../controllers/payment.controller';
import { AdminController } from '../controllers/admin.controller';
import { SettingsController } from '../controllers/settings.controller';
import { authenticate, requireAuth, requireAdmin } from '../middleware/auth';
import { config } from '../config';

const router = Router();

// Ensure upload directory exists
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `upload-${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// =================== AUTH ROUTES ===================
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.post('/auth/logout', AuthController.logout);
router.get('/auth/me', authenticate, AuthController.getMe);
router.put('/auth/profile', authenticate, requireAuth, AuthController.updateProfile);
router.put('/auth/change-password', authenticate, requireAuth, AuthController.changePassword);

// =================== PRODUCT & CATEGORY ROUTES ===================
router.get('/products', ProductController.getProducts);
router.get('/products/suggestions', ProductController.searchSuggestions);
router.get('/products/:slug', ProductController.getProductBySlug);
router.post('/products/:productId/reviews', authenticate, requireAuth, ProductController.addReview);

router.get('/categories', CategoryController.getCategories);

// =================== CART ROUTES ===================
router.get('/cart', authenticate, CartController.getCart);
router.post('/cart/items', authenticate, CartController.addItem);
router.put('/cart/items/:id', authenticate, CartController.updateItemQuantity);
router.delete('/cart/items/:id', authenticate, CartController.removeItem);
router.delete('/cart', authenticate, CartController.clearCart);

// =================== ORDER & CHECKOUT ROUTES ===================
router.post('/orders/calculate', OrderController.calculateCheckout);
router.post('/orders', authenticate, OrderController.createOrder);
router.get('/orders/my', authenticate, requireAuth, OrderController.getMyOrders);
router.get('/orders/track', OrderController.trackOrder);
router.post('/orders/validate-coupon', OrderController.validateCoupon);

// =================== PAYMENT ROUTES ===================
router.get('/payments/verify/:reference', PaymentController.verifyPayment);
router.post('/payments/verify', PaymentController.verifyPayment);
router.post('/payments/zzipi/webhook', PaymentController.handleZzipiWebhook);
router.post('/payments/webhook', PaymentController.handleZzipiWebhook);
router.post('/payments/sandbox/simulate', PaymentController.sandboxSimulatePayment);

// =================== SETTINGS & CONTACT ===================
router.get('/settings', SettingsController.getSettings);
router.post('/contact', SettingsController.submitContactMessage);

// =================== ADMIN ROUTES (PROTECTED) ===================
router.get('/admin/dashboard', authenticate, requireAdmin, AdminController.getDashboardStats);

router.get('/admin/products', authenticate, requireAdmin, AdminController.getAllProducts);
router.post('/admin/products', authenticate, requireAdmin, AdminController.createProduct);
router.put('/admin/products/:id', authenticate, requireAdmin, AdminController.updateProduct);
router.delete('/admin/products/:id', authenticate, requireAdmin, AdminController.deleteProduct);

router.post('/admin/categories', authenticate, requireAdmin, CategoryController.createCategory);
router.put('/admin/categories/:id', authenticate, requireAdmin, CategoryController.updateCategory);
router.delete('/admin/categories/:id', authenticate, requireAdmin, CategoryController.deleteCategory);

router.get('/admin/orders', authenticate, requireAdmin, AdminController.getAllOrders);
router.put('/admin/orders/:id/status', authenticate, requireAdmin, AdminController.updateOrderStatus);

router.get('/admin/inventory', authenticate, requireAdmin, AdminController.getInventory);
router.post('/admin/inventory/adjust', authenticate, requireAdmin, AdminController.adjustStock);

router.get('/admin/customers', authenticate, requireAdmin, AdminController.getCustomers);

router.get('/admin/reviews', authenticate, requireAdmin, AdminController.getReviews);
router.put('/admin/reviews/:id/approval', authenticate, requireAdmin, AdminController.toggleReviewApproval);

router.get('/admin/coupons', authenticate, requireAdmin, AdminController.getCoupons);
router.post('/admin/coupons', authenticate, requireAdmin, AdminController.createCoupon);
router.delete('/admin/coupons/:id', authenticate, requireAdmin, AdminController.deleteCoupon);

router.get('/admin/audit-logs', authenticate, requireAdmin, AdminController.getAuditLogs);
router.put('/admin/settings', authenticate, requireAdmin, SettingsController.updateSettings);
router.get('/admin/messages', authenticate, requireAdmin, SettingsController.getContactMessages);
router.put('/admin/messages/:id', authenticate, requireAdmin, SettingsController.updateMessageStatus);

// =================== FILE UPLOAD ===================
router.post('/upload', authenticate, requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded' });
    return;
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    data: { url: fileUrl },
  });
});

export default router;

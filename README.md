# LIBERTY ELECTRONICS

> **Production-Ready E-Commerce Platform for Liberty Electronics Nigeria**  
> *Authentic Smartphones, Premium MagSafe Cases, Fast Chargers, Power Banks & Electronics.*

---

## 🌟 Visual Identity & Design Alignment

Liberty Electronics features a modern e-commerce storefront designed in accordance with the provided inspiration layout:
- **Primary Color**: Deep / Royal Blue (`#1E40AF` / `#1D4ED8`) for navigation, core CTAs, and active states.
- **Secondary Accent**: Vibrant Orange (`#F97316`) used strategically for discounts, sale badges, and promotional highlights.
- **Header**: Sticky navigation with brand emblem, direct category links (*Cases, Straps, Power Banks, Cables, MagSafe, Charger*), live autocomplete search modal, wishlist badge counter, and interactive cart bag drawer showing live ₦ subtotal.
- **Hero Showcase**: High-impact typography (*"Charge Your Phone Safely!"*), slider controls, and multi-device showcase.
- **Circular Category Pills**: Rounded category navigation with live product counters.
- **Tabbed Product Showcase**: "New Arrivals", "Best Sellers", and "Hot Deals" with verified review ratings and instant quick view.
- **Nigerian Commerce Native**: Complete Nigerian states delivery fee calculation (Lagos, Abuja, Rivers, Nasarawa, etc.), ₦ (Naira) currency formatting, direct WhatsApp support inquiries, and Zzipi payment integration.

---

## 🛠️ Tech Stack

### Frontend (`/client`)
- **React 18** with **TypeScript** & **Vite**
- **Tailwind CSS** for custom brand theming & responsive mobile-first UI
- **React Router DOM v6** for client routing & history management
- **Lucide React** for clean modern iconography
- **Axios** with interceptors for session tracking and JWT authentication
- **Custom Toast & Modal System** for real-time customer feedback

### Backend (`/server`)
- **Node.js** & **Express** with **TypeScript**
- **Prisma ORM** with SQLite (zero external setup required, 100% PostgreSQL compatible)
- **Bcrypt.js** password hashing & **JSON Web Tokens (JWT)** authentication
- **Zod** schema validation for all API inputs
- **Helmet**, **CORS**, and **Express Rate Limit** for security
- **Zzipi Payment Gateway Adapter** with HMAC signature verification & webhook idempotency

### Shared (`/shared`)
- Strongly typed TypeScript interfaces, DTOs, delivery zone configs, and Nigerian state constants shared across client and server.

---

## 🚀 Quick Start & Installation

### 1. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables
Copy `.env.example` to `server/.env`:
```bash
PORT=5000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET=liberty_electronics_super_secure_jwt_secret_key_2026
CLIENT_URL=http://localhost:5173

# Admin Initial Credentials
ADMIN_EMAIL=admin@libertyelectronics.ng
ADMIN_PASSWORD=AdminLiberty2026!

# Zzipi Payment Gateway Integration
ZZIPI_BASE_URL=https://api.zzipi.com/v1
ZZIPI_API_KEY=your_zzipi_api_key
ZZIPI_SECRET=your_zzipi_secret
ZZIPI_MERCHANT_ID=your_zzipi_merchant_id
ZZIPI_WEBHOOK_SECRET=your_zzipi_webhook_secret
ZZIPI_SANDBOX_MODE=true
```

### 3. Database Initialization & Seeding
Generate Prisma client, synchronize database schema, and seed 13+ electronic products, categories, coupons, and initial orders:
```bash
npm run db:push
npm run db:seed
```

### 4. Start Development Servers
Start both backend API (`http://localhost:5000`) and frontend storefront (`http://localhost:5173`):
```bash
npm run dev
```

---

## 🔑 Default Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@libertyelectronics.ng` | `AdminLiberty2026!` |
| **Customer** | `customer@example.com` | `Customer123!` |

---

## 💳 Payment Gateway Architecture (Zzipi)

The payment system uses an enterprise adapter pattern (`PaymentProvider` interface):
1. Customer initiates checkout.
2. Server strictly validates product availability, variant stock, and calculates final totals (including Nigerian State delivery rates and coupon discounts).
3. Server reserves inventory and creates a pending order with a unique order number (`LE-YYYYMMDD-XXXX`).
4. `ZzipiPaymentProvider` initializes payment and returns checkout authorization URL.
5. Customer pays on gateway.
6. Server verifies payment callback or webhook, marks order as `CONFIRMED`, and locks inventory.
7. Development Sandbox mode provides a full interactive test gateway to test success and failure callbacks.

---

## 📦 Key Pages & Routes

### Customer Storefront
- `/` - Modern Homepage (Hero slider, circular categories, tabbed New Arrivals, promo banners)
- `/shop` - Product catalog with live search, filters (category, brand, price slider, in-stock), and sorting
- `/product/:slug` - Product detail with multi-image gallery, variant selectors, verified customer reviews, specs, and WhatsApp inquiry
- `/cart` - Shopping cart with promo coupon application
- `/checkout` - Multi-step checkout with Nigerian state delivery fee calculations and Zzipi gateway redirect
- `/order-success` - Payment confirmation, receipt breakdown, and print receipt
- `/orders/track` - Live shipment tracking timeline
- `/wishlist` - Saved products
- `/account` - Customer dashboard with order history and profile settings
- `/contact` - Contact details (Computer Village, Ikeja), WhatsApp button, and inquiry form
- `/about`, `/privacy-policy`, `/terms`, `/shipping-policy`, `/return-policy`

### Admin Management Portal (`/admin`)
- `/admin` - Dashboard with revenue metrics, today's sales, category breakdown, and recent orders
- `/admin/products` - Product manager (create, edit, delete, stock thresholds, variants, image URLs)
- `/admin/orders` - Order management & status fulfillment updater (`PENDING` → `CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`)
- `/admin/inventory` - Stock tracking, low-stock warnings, and manual audited adjustments
- `/admin/categories` - Category collections and display order manager
- `/admin/customers` - Customer list with order counts and lifetime spend
- `/admin/reviews` - Product review moderation
- `/admin/coupons` - Promotional discount code manager
- `/admin/messages` - Contact form inquiries
- `/admin/settings` - Store details, phone, WhatsApp line, announcement bar, and delivery zones
- `/admin/audit-logs` - Security audit trail for admin actions

---

## 🧪 Automated Testing

Run the test suite:
```bash
npm run test
```
All tests verify price recalculation, order number uniqueness, password hashing, and payment initiation.

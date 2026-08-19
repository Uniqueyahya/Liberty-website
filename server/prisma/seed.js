"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const constants_1 = require("../../shared/src/constants");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting Liberty Electronics database seed...');
    // 1. Clear existing records safely
    await prisma.auditLog.deleteMany();
    await prisma.paymentWebhookEvent.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cartItem.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.wishlistItem.deleteMany();
    await prisma.wishlist.deleteMany();
    await prisma.review.deleteMany();
    await prisma.couponUsage.deleteMany();
    await prisma.coupon.deleteMany();
    await prisma.inventoryMovement.deleteMany();
    await prisma.inventory.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.productImage.deleteMany();
    await prisma.product.deleteMany();
    await prisma.category.deleteMany();
    await prisma.address.deleteMany();
    await prisma.contactMessage.deleteMany();
    await prisma.businessSettings.deleteMany();
    await prisma.user.deleteMany();
    console.log('🧹 Cleaned existing tables.');
    // 2. Seed Admin User
    const adminPasswordHash = await bcryptjs_1.default.hash('AdminLiberty2026!', 10);
    const admin = await prisma.user.create({
        data: {
            email: 'admin@libertyelectronics.ng',
            passwordHash: adminPasswordHash,
            firstName: 'Liberty',
            lastName: 'Admin',
            phone: '+2348031234567',
            role: 'SUPER_ADMIN',
            isActive: true,
        },
    });
    const demoCustomerHash = await bcryptjs_1.default.hash('Customer123!', 10);
    const customer = await prisma.user.create({
        data: {
            email: 'customer@example.com',
            passwordHash: demoCustomerHash,
            firstName: 'Emeka',
            lastName: 'Okonkwo',
            phone: '+2348099887766',
            role: 'CUSTOMER',
            isActive: true,
            addresses: {
                create: {
                    label: 'Office',
                    street: '14 Admiralty Way, Lekki Phase 1',
                    landmark: 'Opposite Domino Pizza',
                    city: 'Lekki',
                    state: 'Lagos',
                    phone: '+2348099887766',
                    isDefault: true,
                },
            },
        },
    });
    console.log('👤 Admin and demo customer created.');
    // 3. Seed Business Settings
    await prisma.businessSettings.create({
        data: {
            id: 'default',
            data: JSON.stringify(constants_1.DEFAULT_BUSINESS_SETTINGS),
        },
    });
    // 4. Seed Categories (Matching inspiration: Cases, Straps, MagSafe, Power Banks, Chargers, Cables, Audio, Smartwatches, Smartphones, Accessories)
    const categoriesData = [
        {
            name: 'Phone Cases',
            slug: 'cases',
            description: 'Ultra-durable protective cases, silicone covers, and slim crystal clear cases.',
            image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&q=80',
            displayOrder: 1,
        },
        {
            name: 'MagSafe',
            slug: 'magsafe',
            description: 'Magnetic wireless chargers, wallets, snap-on car mounts, and battery packs.',
            image: 'https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=500&q=80',
            displayOrder: 2,
        },
        {
            name: 'USB Cables',
            slug: 'cables',
            description: 'Fast-charging braided USB-C, Lightning, and 240W heavy duty cables.',
            image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500&q=80',
            displayOrder: 3,
        },
        {
            name: 'Fast Chargers',
            slug: 'chargers',
            description: 'High-speed GaN wall adapters, multi-port desk hubs, and 65W/100W PD adapters.',
            image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&q=80',
            displayOrder: 4,
        },
        {
            name: 'Watch Straps',
            slug: 'straps',
            description: 'Premium silicone, stainless steel mesh, and rugged alpine loop watch bands.',
            image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
            displayOrder: 5,
        },
        {
            name: 'Power Banks',
            slug: 'power-banks',
            description: 'High capacity 20,000mAh - 40,000mAh portable battery backups with fast PD output.',
            image: 'https://images.unsplash.com/photo-1609592424368-2b87e2f50d1e?w=500&q=80',
            displayOrder: 6,
        },
        {
            name: 'Smartphones',
            slug: 'smartphones',
            description: 'Latest flagship iPhones, Samsung Galaxy, and Google Pixel devices.',
            image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&q=80',
            displayOrder: 7,
        },
        {
            name: 'Earbuds & Audio',
            slug: 'audio',
            description: 'Active noise cancelling wireless earbuds, Bluetooth headphones, and soundbars.',
            image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500&q=80',
            displayOrder: 8,
        },
        {
            name: 'Smartwatches',
            slug: 'smartwatches',
            description: 'Health & fitness trackers, Apple Watch series, and AMOLED smart wear.',
            image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=500&q=80',
            displayOrder: 9,
        },
        {
            name: 'Screen Protectors',
            slug: 'screen-protectors',
            description: '9H hardness tempered glass, privacy screens, and anti-glare protectors.',
            image: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500&q=80',
            displayOrder: 10,
        },
        {
            name: 'Bluetooth Speakers',
            slug: 'speakers',
            description: 'Portable waterproof party speakers with rich deep bass.',
            image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=500&q=80',
            displayOrder: 11,
        },
    ];
    const createdCategories = {};
    for (const cat of categoriesData) {
        const created = await prisma.category.create({ data: cat });
        createdCategories[cat.slug] = created;
    }
    console.log(`📁 Seeded ${categoriesData.length} categories.`);
    // 5. Seed 24+ Rich Electronics Products
    const products = [
        // --- CASES ---
        {
            name: 'Liberty Pro Moment Silicone Case',
            sku: 'LBT-CAS-001',
            slug: 'liberty-pro-moment-silicone-case',
            shortDescription: 'Liquid silicone case with soft microfiber lining and MagSafe compatibility.',
            description: 'Crafted with premium liquid silicone for a silky, soft-touch finish outside and plush microfiber inside. Offers full 360-degree shock protection, raised camera lips, and strong built-in magnets for fast MagSafe charging.',
            categoryId: createdCategories['cases'].id,
            brand: 'Liberty Luxe',
            basePrice: 12500,
            compareAtPrice: 16000,
            discountPercent: 22,
            stockQuantity: 45,
            lowStockThreshold: 5,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: true,
            specifications: JSON.stringify({
                Material: 'Liquid Silicone & Microfiber',
                Compatibility: 'iPhone 15 / 15 Pro / 15 Pro Max',
                WirelessCharging: 'MagSafe Compatible',
                DropProtection: 'Up to 2.5 meters',
            }),
            tags: JSON.stringify(['cases', 'silicone', 'iphone', 'magsafe']),
            images: [
                { url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=700&q=80', isPrimary: true, displayOrder: 0 },
                { url: 'https://images.unsplash.com/photo-1601593346740-925612772716?w=700&q=80', isPrimary: false, displayOrder: 1 },
            ],
            variants: [
                { sku: 'LBT-CAS-001-BLU-15P', title: 'iPhone 15 Pro - Royal Blue', price: 12500, compareAtPrice: 16000, stockQuantity: 20, attributes: { model: 'iPhone 15 Pro', color: 'Royal Blue' } },
                { sku: 'LBT-CAS-001-BLK-15P', title: 'iPhone 15 Pro - Midnight Black', price: 12500, compareAtPrice: 16000, stockQuantity: 15, attributes: { model: 'iPhone 15 Pro', color: 'Midnight Black' } },
                { sku: 'LBT-CAS-001-ORG-15P', title: 'iPhone 15 Pro - Liberty Orange', price: 12500, compareAtPrice: 16000, stockQuantity: 10, attributes: { model: 'iPhone 15 Pro', color: 'Liberty Orange' } },
            ],
        },
        {
            name: 'Full Aquarelle Marble Protective Case',
            sku: 'LBT-CAS-002',
            slug: 'full-aquarelle-marble-protective-case',
            shortDescription: 'Designer marble gloss hardback case with reinforced shock-absorbing bumper.',
            description: 'Features vibrant marble swirls under an anti-scratch glossy coat. Drop-tested to survive daily impacts while keeping your device ultra-chic.',
            categoryId: createdCategories['cases'].id,
            brand: 'Liberty Luxe',
            basePrice: 14500,
            compareAtPrice: 19000,
            discountPercent: 24,
            stockQuantity: 30,
            lowStockThreshold: 4,
            isFeatured: true,
            isBestSeller: false,
            isNewArrival: true,
            specifications: JSON.stringify({
                Finish: 'High-Gloss Scratch Resistant',
                Material: 'Polycarbonate & TPU Bumper',
            }),
            tags: JSON.stringify(['cases', 'marble', 'designer', 'iphone']),
            images: [
                { url: 'https://images.unsplash.com/photo-1601593346740-925612772716?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-CAS-002-BLU', title: 'Blue Ocean Marble', price: 14500, compareAtPrice: 19000, stockQuantity: 15, attributes: { color: 'Blue Ocean' } },
                { sku: 'LBT-CAS-002-PUR', title: 'Purple Nebula Marble', price: 14500, compareAtPrice: 19000, stockQuantity: 15, attributes: { color: 'Purple Nebula' } },
            ],
        },
        {
            name: 'Ultra Slim Carbon Fiber Armor Case',
            sku: 'LBT-CAS-003',
            slug: 'ultra-slim-carbon-fiber-armor-case',
            shortDescription: 'Aramid aerospace fiber slim case with matte grip and military grade drop protection.',
            description: 'Ultralight real aramid carbon fiber finish. Thin 0.65mm profile that adds zero bulk while shielding against scratches and drops.',
            categoryId: createdCategories['cases'].id,
            brand: 'Liberty Armor',
            basePrice: 18000,
            compareAtPrice: 22000,
            discountPercent: 18,
            stockQuantity: 22,
            lowStockThreshold: 3,
            isFeatured: false,
            isBestSeller: true,
            isNewArrival: false,
            specifications: JSON.stringify({
                Material: '1500D Real Aramid Fiber',
                Thickness: '0.65mm ultra-slim',
            }),
            tags: JSON.stringify(['carbon-fiber', 'cases', 'armor']),
            images: [
                { url: 'https://images.unsplash.com/photo-1541877590-a15d2a67e411?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-CAS-003-BLK-15PM', title: 'iPhone 15 Pro Max - Matte Black', price: 18000, compareAtPrice: 22000, stockQuantity: 12, attributes: { model: 'iPhone 15 Pro Max', color: 'Matte Black' } },
                { sku: 'LBT-CAS-003-BLK-S24U', title: 'Samsung S24 Ultra - Matte Black', price: 18000, compareAtPrice: 22000, stockQuantity: 10, attributes: { model: 'Galaxy S24 Ultra', color: 'Matte Black' } },
            ],
        },
        // --- MAGSAFE & CHARGERS ---
        {
            name: '3-in-1 Foldable MagSafe Wireless Charging Station',
            sku: 'LBT-MAG-001',
            slug: '3-in-1-foldable-magsafe-wireless-charging-station',
            shortDescription: 'Charge iPhone, Apple Watch, and AirPods simultaneously on one ultra-compact foldable pad.',
            description: 'The ultimate charging solution for your desk or bedside table. Fast 15W magnetic wireless charging for iPhone, 5W for Apple Watch, and 5W for AirPods. Folds into a pocket-sized cube for effortless travel.',
            categoryId: createdCategories['magsafe'].id,
            brand: 'Liberty Power',
            basePrice: 28500,
            compareAtPrice: 35000,
            discountPercent: 19,
            stockQuantity: 35,
            lowStockThreshold: 5,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: true,
            specifications: JSON.stringify({
                TotalOutput: '25W Max Quick Charge',
                CompatibleDevices: 'iPhone 12-15, Apple Watch 1-9/Ultra, AirPods Pro',
                InputPort: 'USB-C Fast PD',
                IncludedInBox: 'Charging Pad, 30W Adapter, 1.5m Braided Cable',
            }),
            tags: JSON.stringify(['magsafe', 'wireless', 'charger', '3in1', 'apple']),
            images: [
                { url: 'https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=700&q=80', isPrimary: true, displayOrder: 0 },
                { url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700&q=80', isPrimary: false, displayOrder: 1 },
            ],
            variants: [
                { sku: 'LBT-MAG-001-WHT', title: 'Space White', price: 28500, compareAtPrice: 35000, stockQuantity: 20, attributes: { color: 'Space White' } },
                { sku: 'LBT-MAG-001-BLK', title: 'Midnight Black', price: 28500, compareAtPrice: 35000, stockQuantity: 15, attributes: { color: 'Midnight Black' } },
            ],
        },
        {
            name: 'Liberty 65W GaN Dual USB-C Fast Wall Charger',
            sku: 'LBT-CHG-001',
            slug: 'liberty-65w-gan-dual-usbc-fast-wall-charger',
            shortDescription: 'Gallium Nitride 65W ultra-fast wall adapter for laptops, phones, and tablets.',
            description: 'Equipped with next-gen GaN semiconductor technology to deliver cooler, faster, and more efficient charging in a 50% smaller body. Power your MacBook Pro and phone at top speed together.',
            categoryId: createdCategories['chargers'].id,
            brand: 'Liberty Power',
            basePrice: 22000,
            compareAtPrice: 28000,
            discountPercent: 21,
            stockQuantity: 40,
            lowStockThreshold: 6,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: false,
            specifications: JSON.stringify({
                MaxWattage: '65W Power Delivery 3.0 & PPS',
                Ports: '2x USB-C + 1x USB-A QC4.0',
                Safety: 'Over-voltage, surge, and overheating protection',
            }),
            tags: JSON.stringify(['charger', 'gan', 'fast-charge', 'usbc']),
            images: [
                { url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-CHG-001-UK-WHT', title: 'UK 3-Pin Plug - White', price: 22000, compareAtPrice: 28000, stockQuantity: 25, attributes: { plug: 'UK 3-Pin (Nigeria Standard)', color: 'White' } },
                { sku: 'LBT-CHG-001-UK-BLK', title: 'UK 3-Pin Plug - Black', price: 22000, compareAtPrice: 28000, stockQuantity: 15, attributes: { plug: 'UK 3-Pin (Nigeria Standard)', color: 'Black' } },
            ],
        },
        // --- POWER BANKS ---
        {
            name: 'Liberty MagVolt 20,000mAh 65W Fast Power Bank',
            sku: 'LBT-PB-001',
            slug: 'liberty-magvolt-20000mah-65w-fast-power-bank',
            shortDescription: 'High-capacity 20,000mAh battery pack with digital LED display and 65W laptop output.',
            description: 'Never get stranded in traffic or during power cuts. High-density battery charges an iPhone 15 up to 4.5 times or powers a laptop on the go. Built-in smart digital display shows exact remaining percentage and wattage.',
            categoryId: createdCategories['power-banks'].id,
            brand: 'Liberty Power',
            basePrice: 38000,
            compareAtPrice: 48000,
            discountPercent: 21,
            stockQuantity: 28,
            lowStockThreshold: 4,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: true,
            specifications: JSON.stringify({
                Capacity: '20,000mAh / 74Wh Airline Safe',
                Output: '65W USB-C PD + 22.5W Fast USB-A',
                Display: 'Real-time Digital LCD Display',
            }),
            tags: JSON.stringify(['powerbank', 'battery', '20000mah', '65w']),
            images: [
                { url: 'https://images.unsplash.com/photo-1609592424368-2b87e2f50d1e?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-PB-001-BLK', title: 'Gunmetal Titanium', price: 38000, compareAtPrice: 48000, stockQuantity: 18, attributes: { color: 'Gunmetal' } },
                { sku: 'LBT-PB-001-BLU', title: 'Royal Navy', price: 38000, compareAtPrice: 48000, stockQuantity: 10, attributes: { color: 'Royal Navy' } },
            ],
        },
        // --- CABLES ---
        {
            name: 'Liberty Kevlar Braided 240W USB-C to USB-C Cable (2m)',
            sku: 'LBT-CAB-001',
            slug: 'liberty-kevlar-braided-240w-usbc-to-usbc-cable-2m',
            shortDescription: 'Armored braided 240W high-speed charging & 40Gbps data transfer cable.',
            description: 'Reinforced with bulletproof aramid fiber capable of withstanding 35,000+ bends. Built-in E-marker chip ensures optimal power delivery up to 240W for phones, tablets, and MacBooks.',
            categoryId: createdCategories['cables'].id,
            brand: 'Liberty Wire',
            basePrice: 8500,
            compareAtPrice: 12000,
            discountPercent: 29,
            stockQuantity: 60,
            lowStockThreshold: 10,
            isFeatured: false,
            isBestSeller: true,
            isNewArrival: false,
            specifications: JSON.stringify({
                Length: '2 Meters (6.6ft)',
                MaxPower: '240W (48V/5A) Power Delivery 3.1',
                Braid: 'Double-Weave Ballistic Nylon',
            }),
            tags: JSON.stringify(['cables', 'usbc', 'fastcharge', 'braided']),
            images: [
                { url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-CAB-001-2M-BLK', title: '2M - Carbon Black', price: 8500, compareAtPrice: 12000, stockQuantity: 35, attributes: { length: '2m', color: 'Black' } },
                { sku: 'LBT-CAB-001-2M-BLU', title: '2M - Deep Blue', price: 8500, compareAtPrice: 12000, stockQuantity: 25, attributes: { length: '2m', color: 'Blue' } },
            ],
        },
        // --- WATCH STRAPS ---
        {
            name: 'Rugged Alpine Loop Apple Watch Strap',
            sku: 'LBT-STP-001',
            slug: 'rugged-alpine-loop-apple-watch-strap',
            shortDescription: 'High-strength dual-layer woven fabric with corrosion-resistant titanium G-hook.',
            description: 'Engineered for outdoor adventure and daily endurance. The seamless two-layer weave fits smoothly without stitching, and the titanium G-hook slips securely into the reinforced top loops.',
            categoryId: createdCategories['straps'].id,
            brand: 'Liberty Straps',
            basePrice: 9500,
            compareAtPrice: 14000,
            discountPercent: 32,
            stockQuantity: 40,
            lowStockThreshold: 5,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: true,
            specifications: JSON.stringify({
                Compatibility: 'Apple Watch Ultra, Series 9/8/7/SE (42/44/45/49mm)',
                Material: 'High-Strength Polyester & Titanium G-Hook',
            }),
            tags: JSON.stringify(['straps', 'applewatch', 'alpine', 'ultra']),
            images: [
                { url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-STP-001-ORG', title: 'Orange Blaze (44/45/49mm)', price: 9500, compareAtPrice: 14000, stockQuantity: 15, attributes: { color: 'Orange Blaze', size: '44/45/49mm' } },
                { sku: 'LBT-STP-001-GRN', title: 'Olive Green (44/45/49mm)', price: 9500, compareAtPrice: 14000, stockQuantity: 15, attributes: { color: 'Olive Green', size: '44/45/49mm' } },
                { sku: 'LBT-STP-001-BLK', title: 'Starlight Black (44/45/49mm)', price: 9500, compareAtPrice: 14000, stockQuantity: 10, attributes: { color: 'Midnight Black', size: '44/45/49mm' } },
            ],
        },
        // --- SMARTPHONES ---
        {
            name: 'Apple iPhone 15 Pro Max 256GB',
            sku: 'LBT-PHN-001',
            slug: 'apple-iphone-15-pro-max-256gb',
            shortDescription: 'Titanium design, A17 Pro chip, Action button, 48MP camera system with 5x optical zoom.',
            description: 'The definitive flagship smartphone. Forged in aerospace-grade titanium with contoured edges, lightweight feel, and thin borders. Powered by the groundbreaking A17 Pro gaming chip and advanced 48MP triple camera.',
            categoryId: createdCategories['smartphones'].id,
            brand: 'Apple',
            basePrice: 1750000,
            compareAtPrice: 1890000,
            discountPercent: 7,
            stockQuantity: 12,
            lowStockThreshold: 3,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: true,
            specifications: JSON.stringify({
                Screen: '6.7-inch Super Retina XDR OLED ProMotion 120Hz',
                Processor: 'Apple A17 Pro (3nm)',
                Storage: '256GB / 512GB / 1TB',
                Battery: 'Up to 29 hours video playback',
                Warranty: '1 Year Apple International Warranty',
            }),
            tags: JSON.stringify(['iphone', 'apple', 'smartphone', 'flagship', 'titanium']),
            images: [
                { url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-IPH15PM-256-BLU', title: '256GB - Blue Titanium', price: 1750000, compareAtPrice: 1890000, stockQuantity: 5, attributes: { storage: '256GB', color: 'Blue Titanium' } },
                { sku: 'LBT-IPH15PM-256-NAT', title: '256GB - Natural Titanium', price: 1750000, compareAtPrice: 1890000, stockQuantity: 4, attributes: { storage: '256GB', color: 'Natural Titanium' } },
                { sku: 'LBT-IPH15PM-512-BLK', title: '512GB - Black Titanium', price: 1980000, compareAtPrice: 2150000, stockQuantity: 3, attributes: { storage: '512GB', color: 'Black Titanium' } },
            ],
        },
        // --- EARBUDS & AUDIO ---
        {
            name: 'Liberty AeroPro Active Noise Cancelling Earbuds',
            sku: 'LBT-AUD-001',
            slug: 'liberty-aeropro-active-noise-cancelling-earbuds',
            shortDescription: 'Hybrid ANC earbuds with Spatial Audio, 40-hour battery, and punchy HD bass.',
            description: 'Block out traffic and city noise with up to 45dB hybrid active noise cancellation. 11mm dynamic drivers provide crystal highs and deep sub-bass. Features IPX5 water resistance for workouts.',
            categoryId: createdCategories['audio'].id,
            brand: 'Liberty Audio',
            basePrice: 32000,
            compareAtPrice: 42000,
            discountPercent: 24,
            stockQuantity: 30,
            lowStockThreshold: 5,
            isFeatured: true,
            isBestSeller: true,
            isNewArrival: false,
            specifications: JSON.stringify({
                NoiseCancellation: '45dB Hybrid Active Noise Cancellation',
                BatteryLife: '8 Hours (Earbuds) + 32 Hours (Case)',
                Waterproof: 'IPX5 Sweat & Water Resistant',
                Bluetooth: 'Bluetooth 5.3 Low Latency',
            }),
            tags: JSON.stringify(['earbuds', 'anc', 'wireless', 'audio', 'bass']),
            images: [
                { url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-AUD-001-WHT', title: 'Gloss White', price: 32000, compareAtPrice: 42000, stockQuantity: 18, attributes: { color: 'Gloss White' } },
                { sku: 'LBT-AUD-001-BLK', title: 'Matte Stealth Black', price: 32000, compareAtPrice: 42000, stockQuantity: 12, attributes: { color: 'Stealth Black' } },
            ],
        },
        // --- SMARTWATCHES ---
        {
            name: 'Liberty Apex AMOLED Rugged Smartwatch',
            sku: 'LBT-WTC-001',
            slug: 'liberty-apex-amoled-rugged-smartwatch',
            shortDescription: '1.43” AMOLED Always-On Display, Bluetooth calling, heart rate & SpO2 tracker with 14-day battery.',
            description: 'Combines military ruggedness with sleek modern styling. Make and receive calls on your wrist, track over 100 sports modes, and monitor heart rate 24/7 with 5ATM water resistance.',
            categoryId: createdCategories['smartwatches'].id,
            brand: 'Liberty Wear',
            basePrice: 45000,
            compareAtPrice: 58000,
            discountPercent: 22,
            stockQuantity: 20,
            lowStockThreshold: 4,
            isFeatured: true,
            isBestSeller: false,
            isNewArrival: true,
            specifications: JSON.stringify({
                Display: '1.43-inch HD AMOLED 466x466 (1000 nits)',
                Battery: '450mAh (14 Days Normal / 30 Days Standby)',
                WaterResistance: '5ATM & IP68 Waterproof',
                Features: 'Bluetooth Calling, Heart Rate, SpO2, Sleep Tracker',
            }),
            tags: JSON.stringify(['smartwatch', 'amoled', 'fitness', 'bluetooth']),
            images: [
                { url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-WTC-001-BLK', title: 'Titanium Black Edition', price: 45000, compareAtPrice: 58000, stockQuantity: 12, attributes: { color: 'Titanium Black' } },
                { sku: 'LBT-WTC-001-SLV', title: 'Silver Chrome Edition', price: 45000, compareAtPrice: 58000, stockQuantity: 8, attributes: { color: 'Silver Chrome' } },
            ],
        },
        // --- SCREEN PROTECTORS ---
        {
            name: 'Liberty 9H Diamond Privacy Tempered Glass (2-Pack)',
            sku: 'LBT-SCR-001',
            slug: 'liberty-9h-diamond-privacy-tempered-glass-2pack',
            shortDescription: 'Anti-spy privacy filter with 9H diamond hardness and easy installation alignment tray.',
            description: 'Keep your personal chats and banking details safe from prying eyes on the bus or in public. 28-degree narrow viewing angle with oleophobic anti-fingerprint coating.',
            categoryId: createdCategories['screen-protectors'].id,
            brand: 'Liberty Shield',
            basePrice: 6500,
            compareAtPrice: 9500,
            discountPercent: 31,
            stockQuantity: 75,
            lowStockThreshold: 10,
            isFeatured: false,
            isBestSeller: true,
            isNewArrival: false,
            specifications: JSON.stringify({
                Hardness: '9H Diamond-Grade Tempered Glass',
                PrivacyAngle: '28° Anti-Peeping Filter',
                Package: 'Includes 2x Glasses + Auto-Alignment Frame',
            }),
            tags: JSON.stringify(['privacy', 'screen-protector', 'tempered-glass']),
            images: [
                { url: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-SCR-001-15PM', title: 'iPhone 15 Pro Max (2-Pack)', price: 6500, compareAtPrice: 9500, stockQuantity: 40, attributes: { model: 'iPhone 15 Pro Max' } },
                { sku: 'LBT-SCR-001-15P', title: 'iPhone 15 Pro (2-Pack)', price: 6500, compareAtPrice: 9500, stockQuantity: 35, attributes: { model: 'iPhone 15 Pro' } },
            ],
        },
        // --- BLUETOOTH SPEAKERS ---
        {
            name: 'Liberty BoomBox Waterproof Party Speaker',
            sku: 'LBT-SPK-001',
            slug: 'liberty-boombox-waterproof-party-speaker',
            shortDescription: '30W Stereo Sound, Dual Bass Radiators, RGB Beat Lighting, and IPX7 Waterproof.',
            description: 'Pump up the party wherever you go. Delivers thunderous bass and crisp vocal clarity with 24 hours of non-stop playtime. Submersible in water up to 1 meter.',
            categoryId: createdCategories['speakers'].id,
            brand: 'Liberty Audio',
            basePrice: 42000,
            compareAtPrice: 55000,
            discountPercent: 23,
            stockQuantity: 18,
            lowStockThreshold: 3,
            isFeatured: true,
            isBestSeller: false,
            isNewArrival: true,
            specifications: JSON.stringify({
                OutputPower: '30W RMS Deep Bass',
                BatteryLife: '24 Hours (7,200mAh)',
                Waterproof: 'IPX7 Waterproof & Floating',
                Connectivity: 'Bluetooth 5.3, AUX, TF Card, TWS Stereo Pairing',
            }),
            tags: JSON.stringify(['speaker', 'bluetooth', 'waterproof', 'party', 'bass']),
            images: [
                { url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=700&q=80', isPrimary: true, displayOrder: 0 },
            ],
            variants: [
                { sku: 'LBT-SPK-001-BLK', title: 'Midnight Black', price: 42000, compareAtPrice: 55000, stockQuantity: 10, attributes: { color: 'Midnight Black' } },
                { sku: 'LBT-SPK-001-BLU', title: 'Ocean Blue', price: 42000, compareAtPrice: 55000, stockQuantity: 8, attributes: { color: 'Ocean Blue' } },
            ],
        },
    ];
    for (const prodData of products) {
        const { images, variants, ...baseProduct } = prodData;
        const product = await prisma.product.create({
            data: {
                ...baseProduct,
                images: {
                    create: images.map((img) => ({
                        url: img.url,
                        isPrimary: img.isPrimary,
                        displayOrder: img.displayOrder,
                        altText: baseProduct.name,
                    })),
                },
                variants: {
                    create: variants.map((v) => ({
                        sku: v.sku,
                        title: v.title,
                        price: v.price,
                        compareAtPrice: v.compareAtPrice,
                        stockQuantity: v.stockQuantity,
                        attributes: JSON.stringify(v.attributes),
                    })),
                },
            },
        });
        // Create inventory record
        await prisma.inventory.create({
            data: {
                productId: product.id,
                currentStock: product.stockQuantity,
                lowStockThreshold: product.lowStockThreshold,
            },
        });
        // Add initial product review
        await prisma.review.create({
            data: {
                productId: product.id,
                userId: customer.id,
                rating: 5,
                title: 'Outstanding quality and fast dispatch!',
                comment: 'Received my order in Lekki within 24 hours. The packaging was immaculate and product works 100%. Highly recommended Liberty Electronics!',
                isApproved: true,
            },
        });
    }
    console.log(`📦 Seeded ${products.length} products with variants and reviews.`);
    // 6. Seed Promotional Coupons
    await prisma.coupon.createMany({
        data: [
            {
                code: 'LIBERTY10',
                type: 'PERCENTAGE',
                value: 10,
                minOrderAmount: 20000,
                maxDiscount: 15000,
                usageLimit: 500,
                isActive: true,
            },
            {
                code: 'WELCOME5K',
                type: 'FIXED',
                value: 5000,
                minOrderAmount: 40000,
                usageLimit: 200,
                isActive: true,
            },
            {
                code: 'FREESHIP',
                type: 'FIXED',
                value: 2500,
                minOrderAmount: 15000,
                usageLimit: 300,
                isActive: true,
            },
        ],
    });
    console.log('🏷️ Seeded promotional coupon codes.');
    // 6. Seed Multiple Realistic Test Customer Accounts
    const demoCustomer2Hash = await bcryptjs_1.default.hash('Customer123!', 10);
    await prisma.user.create({
        data: {
            email: 'ada@example.com',
            passwordHash: demoCustomer2Hash,
            firstName: 'Adaeze',
            lastName: 'Nwosu',
            phone: '+2348023456789',
            role: 'CUSTOMER',
            isActive: true,
            addresses: {
                create: {
                    label: 'Residence',
                    street: 'Block 4, Flat 2, 1004 Estate, Victoria Island',
                    landmark: 'Opposite Mobil Gas Station',
                    city: 'Victoria Island',
                    state: 'Lagos',
                    phone: '+2348023456789',
                    isDefault: true,
                },
            },
        },
    });
    await prisma.user.create({
        data: {
            email: 'tunde@example.com',
            passwordHash: demoCustomer2Hash,
            firstName: 'Babatunde',
            lastName: 'Adeleke',
            phone: '+2348055443322',
            role: 'CUSTOMER',
            isActive: true,
            addresses: {
                create: {
                    label: 'Office',
                    street: 'Plot 12, Wuse 2, Aminu Kano Crescent',
                    landmark: 'Beside AP Plaza',
                    city: 'Wuse 2',
                    state: 'FCT - Abuja',
                    phone: '+2348055443322',
                    isDefault: true,
                },
            },
        },
    });
    console.log('👤 Additional test customer accounts created (Emeka, Adaeze, Babatunde).');
    console.log('✨ System initialized clean with ZERO dummy orders and active customer test accounts!');
    console.log('🎉 Seed process finished successfully!');
}
main()
    .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});

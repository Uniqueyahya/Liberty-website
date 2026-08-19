import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { api } from '../services/api';
import { ProductDTO, CategoryDTO } from '@shared/types';
import { ProductCard } from '../components/product/ProductCard';
import { QuickViewModal } from '../components/product/QuickViewModal';
import { WhatsAppButton } from '../components/common/WhatsAppButton';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);

  // Hero Slider states matching inspiration layout
  const heroSlides = [
    {
      id: 1,
      title: 'Charge Your Phone Safely!',
      subtitle: 'Premium MagSafe docks, certified GaN fast chargers, and reinforced braided cables built for longevity.',
      primaryBtnText: 'TO SHOP',
      primaryBtnLink: '/shop',
      secondaryBtnText: 'EXPLORE DEALS',
      secondaryBtnLink: '/shop',
      image: '/images/hero/hero-showcase.jpg',
    },
    {
      id: 2,
      title: 'Flawless Armor & Sleek Style',
      subtitle: 'Liquid silicone and drop-tested protective cases designed to guard your iPhone and Galaxy devices.',
      primaryBtnText: 'SHOP CASES',
      primaryBtnLink: '/shop?category=cases',
      secondaryBtnText: 'VIEW STRAPS',
      secondaryBtnLink: '/shop?category=apple-watch-straps',
      image: '/images/hero/hero-showcase.jpg',
    },
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=24'),
        ]);

        if (catRes.data.data?.categories) {
          setCategories(catRes.data.data.categories);
        }
        if (prodRes.data.data?.products) {
          setProducts(prodRes.data.data.products);
        }
      } catch (err) {
        console.error('Failed to load homepage data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const activeHero = heroSlides[currentSlide];

  // Tab filter matching inspiration: "CASES", "STRAPS", "MAGSAFE", "ALL"
  const filteredProducts = products.filter((p) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'cases') return p.category?.slug.includes('case');
    if (activeTab === 'straps') return p.category?.slug.includes('strap');
    if (activeTab === 'magsafe') return p.category?.slug.includes('magsafe') || p.category?.slug.includes('charger');
    return true;
  });

  const featuredDeals = products.filter((p) => p.isFeatured || p.isBestSeller).slice(0, 8);

  return (
    <div className="space-y-12 pb-16">
      {/* 1. HERO SECTION (Matching Inspiration Layout) */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-bold text-[#1E40AF] uppercase tracking-wider">
                Liberty Electronics Store
              </span>

              <h1 className="font-extrabold text-3xl sm:text-4xl lg:text-5xl text-gray-900 leading-tight">
                {activeHero.title}
              </h1>

              <p className="text-sm text-gray-600 max-w-lg leading-relaxed">
                {activeHero.subtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={activeHero.primaryBtnLink}
                  className="px-6 py-3 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-2"
                >
                  <span>{activeHero.primaryBtnText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to={activeHero.secondaryBtnLink}
                  className="px-6 py-3 rounded-md bg-white border border-gray-300 text-gray-800 font-bold text-xs uppercase tracking-wider hover:bg-gray-50 transition-colors"
                >
                  {activeHero.secondaryBtnText}
                </Link>
              </div>

              {/* Slider Dots */}
              <div className="flex items-center gap-2 pt-4">
                {heroSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-2 rounded-full transition-all ${
                      currentSlide === idx ? 'w-6 bg-[#1E40AF]' : 'w-2 bg-gray-300'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* Right Product Image */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="relative w-full max-w-md aspect-square bg-[#F8F9FA] rounded-lg p-6 flex items-center justify-center border border-gray-200">
                <img
                  src={activeHero.image}
                  alt="Liberty Electronics Device Showcase"
                  className="max-h-[380px] w-auto object-contain"
                />
              </div>

              {/* Arrow Controls */}
              <button
                onClick={prevSlide}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-gray-200 text-gray-700 flex items-center justify-center hover:bg-gray-100 transition-colors"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={nextSlide}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-gray-200 text-gray-700 flex items-center justify-center hover:bg-gray-100 transition-colors"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CIRCULAR CATEGORY NAVIGATION (Matching Inspiration Layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
          <h2 className="font-bold text-base text-gray-900 uppercase tracking-wider">
            Explore Categories
          </h2>
          <Link to="/shop" className="text-xs font-bold text-[#1E40AF] hover:underline flex items-center gap-1">
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 text-center">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              className="group flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 transition-colors"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border border-gray-200 p-3 flex items-center justify-center">
                <img
                  src={cat.image || 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=150'}
                  alt={cat.name}
                  className="w-12 h-12 sm:w-14 sm:h-14 object-contain"
                />
              </div>
              <div>
                <p className="font-bold text-xs text-gray-900 group-hover:text-[#1E40AF] truncate max-w-[95px]">
                  {cat.name}
                </p>
                <p className="text-[11px] text-gray-500">{cat.productCount} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. TABBED NEW ARRIVALS (Matching Inspiration Layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 mb-6">
          <div>
            <h2 className="font-extrabold text-xl text-gray-900">
              New Arrivals
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Latest releases, certified chargers, and MagSafe accessories
            </p>
          </div>

          {/* Inspiration Tab Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: 'ALL PRODUCTS' },
              { id: 'cases', label: 'CASES' },
              { id: 'straps', label: 'STRAPS' },
              { id: 'magsafe', label: 'MAGSAFE' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-md font-bold text-xs uppercase tracking-wider transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#1E40AF] text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-[#1E40AF] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center text-gray-500 text-xs">
            No products found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.slice(0, 12).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. PROMOTIONAL NOTICE BANNER (Clean Solid Background) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#1E40AF] rounded-lg p-6 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6 border border-[#1E3A8A]">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">
              Special Store Discount
            </span>
            <h3 className="font-extrabold text-2xl sm:text-3xl text-white">
              Get 10% Off Your First Order
            </h3>
            <p className="text-xs text-blue-100 max-w-md">
              Use promotional coupon code <strong className="font-mono bg-blue-900 px-2 py-0.5 rounded text-white">LIBERTY10</strong> during checkout on any mobile accessory or charging dock.
            </p>
          </div>

          <Link
            to="/shop"
            className="px-6 py-3 rounded-md bg-white text-[#1E40AF] font-bold text-xs uppercase tracking-wider hover:bg-gray-100 transition-colors whitespace-nowrap"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* 5. BEST SELLERS & POPULAR PICKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
          <div>
            <h2 className="font-extrabold text-xl text-gray-900">
              Popular Picks
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Tested customer favorites and fast-charging staples
            </p>
          </div>

          <Link to="/shop" className="text-xs font-bold text-[#1E40AF] hover:underline flex items-center gap-1">
            <span>View Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredDeals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(p) => setQuickViewProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      {/* Floating WhatsApp Support Button */}
      <WhatsAppButton />
    </div>
  );
};

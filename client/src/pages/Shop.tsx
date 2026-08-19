import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  X,
  Search,
  ChevronDown,
} from 'lucide-react';
import { api } from '../services/api';
import { ProductDTO, CategoryDTO } from '@shared/types';
import { ProductCard } from '../components/product/ProductCard';
import { QuickViewModal } from '../components/product/QuickViewModal';
import { formatPrice } from '../utils/formatters';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Filters from query params
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'newest';
  const minPriceParam = searchParams.get('minPrice') || '';
  const maxPriceParam = searchParams.get('maxPrice') || '';
  const inStockParam = searchParams.get('inStock') === 'true';

  // Local filter states
  const [searchInput, setSearchInput] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [sortBy, setSortBy] = useState(sortParam);
  const [inStockOnly, setInStockOnly] = useState(inStockParam);
  const [priceRange, setPriceRange] = useState<number>(
    maxPriceParam ? Number(maxPriceParam) : 500000
  );

  // Fetch categories once
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.data?.categories) {
          setCategories(res.data.data.categories);
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch products upon filter changes
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (categoryParam) params.set('category', categoryParam);
        if (searchParam) params.set('search', searchParam);
        if (sortParam) params.set('sort', sortParam);
        if (minPriceParam) params.set('minPrice', minPriceParam);
        if (maxPriceParam) params.set('maxPrice', maxPriceParam);
        if (inStockParam) params.set('inStock', 'true');
        params.set('limit', '50');

        const res = await api.get(`/products?${params.toString()}`);
        if (res.data.data?.products) {
          setProducts(res.data.data.products);
        }
      } catch (err) {
        console.error('Failed to load catalog:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [categoryParam, searchParam, sortParam, minPriceParam, maxPriceParam, inStockParam]);

  // Apply filters to URL
  const applyFilters = () => {
    const next = new URLSearchParams();
    if (selectedCategory) next.set('category', selectedCategory);
    if (searchInput.trim()) next.set('search', searchInput.trim());
    if (sortBy) next.set('sort', sortBy);
    if (priceRange < 500000) next.set('maxPrice', priceRange.toString());
    if (inStockOnly) next.set('inStock', 'true');
    setSearchParams(next);
    setMobileFilterOpen(false);
  };

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSearchInput('');
    setSortBy('newest');
    setInStockOnly(false);
    setPriceRange(500000);
    setSearchParams(new URLSearchParams());
    setMobileFilterOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-2xl text-gray-900">
            Products Catalog
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Browse authentic devices, certified MagSafe accessories, GaN chargers, and protective cases
          </p>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="md:hidden px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-md flex items-center gap-1.5"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-500 hidden sm:inline">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                const next = new URLSearchParams(searchParams);
                next.set('sort', e.target.value);
                setSearchParams(next);
              }}
              className="bg-white border border-gray-200 rounded-md px-3 py-2 text-xs text-gray-800 focus:outline-none focus:border-[#1E40AF]"
            >
              <option value="newest">Newest Additions</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Popular / Best Sellers</option>
              <option value="rating">Customer Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar + Products */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Filter Sidebar (Desktop) */}
        <aside className="hidden md:block md:col-span-3 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900">
                Filter Catalog
              </h2>
              {(selectedCategory || searchParam || inStockParam || maxPriceParam) && (
                <button
                  onClick={clearAllFilters}
                  className="text-[11px] font-bold text-[#1E40AF] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Keyword Search */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700">Search</label>
              <div className="relative">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                  placeholder="Keyword or model..."
                  className="w-full text-xs p-2.5 pl-8 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
                <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Categories Filter */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-700">Categories</label>
              <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                <button
                  onClick={() => {
                    setSelectedCategory('');
                    const next = new URLSearchParams(searchParams);
                    next.delete('category');
                    setSearchParams(next);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium ${
                    !selectedCategory
                      ? 'bg-blue-50 text-[#1E40AF] font-bold'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  All Categories
                </button>

                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCategory(c.slug);
                      const next = new URLSearchParams(searchParams);
                      next.set('category', c.slug);
                      setSearchParams(next);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs ${
                      selectedCategory === c.slug
                        ? 'bg-blue-50 text-[#1E40AF] font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="truncate">{c.name}</span>
                    <span className="text-[10px] text-gray-400">{c.productCount}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-gray-700">
                <span>Max Price</span>
                <span className="text-[#1E40AF]">{formatPrice(priceRange)}</span>
              </div>
              <input
                type="range"
                min="5000"
                max="500000"
                step="5000"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-[#1E40AF]"
              />
            </div>

            {/* In Stock Toggle */}
            <div className="pt-2 border-t border-gray-100">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-[#1E40AF]"
                />
                <span>In Stock Only</span>
              </label>
            </div>

            <button
              onClick={applyFilters}
              className="w-full py-2.5 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Apply Filter
            </button>
          </div>
        </aside>

        {/* Right Products Catalog (Desktop: 9 cols) */}
        <main className="md:col-span-9 space-y-4">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Showing <strong>{products.length}</strong> available items</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20 bg-white border border-gray-200 rounded-lg">
              <div className="w-8 h-8 border-2 border-[#1E40AF] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center space-y-3">
              <p className="text-sm font-bold text-gray-800">No matching products found</p>
              <p className="text-xs text-gray-500 max-w-sm mx-auto">
                Try clearing your search query or selecting a different product category.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-5 py-2 rounded-md bg-[#1E40AF] text-white text-xs font-bold uppercase"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onQuickView={(prod) => setQuickViewProduct(prod)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

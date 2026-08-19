import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User as UserIcon,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { api } from '../../services/api';
import { ProductDTO, CategoryDTO } from '@shared/types';
import { formatPrice } from '../../utils/formatters';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, toggleCart, totalItems } = useCart();
  const { itemCount: wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<ProductDTO[]>([]);
  const [searching, setSearching] = useState<boolean>(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Inspiration primary navigation categories
  const mainCategories = [
    { name: 'Cases', path: '/shop?category=cases' },
    { name: 'Straps', path: '/shop?category=apple-watch-straps' },
    { name: 'Power Banks', path: '/shop?category=power-banks' },
    { name: 'Cables', path: '/shop?category=cables' },
    { name: 'MagSafe', path: '/shop?category=magsafe' },
    { name: 'Charger', path: '/shop?category=chargers' },
    { name: 'Smartphones', path: '/shop?category=smartphones' },
    { name: 'Earbuds', path: '/shop?category=earbuds' },
    { name: 'All Products', path: '/shop' },
  ];

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Search input focus
  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Live search query debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const res = await api.get(`/products?search=${encodeURIComponent(searchQuery)}&limit=5`);
        if (res.data.data?.products) {
          setSearchResults(res.data.data.products);
        }
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <BrandLogo />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-6 text-xs font-semibold text-gray-700">
            {mainCategories.map((cat) => (
              <Link
                key={cat.name}
                to={cat.path}
                className="hover:text-[#1E40AF] transition-colors py-1"
              >
                {cat.name}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 text-gray-700 hover:text-[#1E40AF] hover:bg-gray-100 rounded-md transition-colors"
              aria-label="Search store"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className="p-2 text-gray-700 hover:text-[#1E40AF] hover:bg-gray-100 rounded-md transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#1E40AF] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Bag Drawer Trigger */}
            <button
              onClick={toggleCart}
              className="flex items-center gap-2 p-2 text-gray-800 hover:text-[#1E40AF] hover:bg-gray-100 rounded-md transition-colors"
              aria-label="Open Shopping Bag"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#1E40AF] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline font-bold text-xs">
                {formatPrice(cart?.subtotal || 0)}
              </span>
            </button>

            {/* User Account Dropdown */}
            <div className="relative" ref={userDropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-1.5 p-2 text-gray-700 hover:text-[#1E40AF] hover:bg-gray-100 rounded-md transition-colors"
                aria-label="User menu"
              >
                <UserIcon className="w-5 h-5" />
                {isAuthenticated && user && (
                  <span className="hidden md:inline text-xs font-semibold text-gray-900 max-w-[80px] truncate">
                    {user.firstName}
                  </span>
                )}
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-md border border-gray-200 py-1.5 z-50">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="font-semibold text-xs text-gray-900 truncate">
                          {user?.firstName} {user?.lastName}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
                      </div>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="block px-4 py-2 text-xs font-bold text-[#1E40AF] hover:bg-blue-50"
                        >
                          Admin Dashboard
                        </Link>
                      )}

                      <Link
                        to="/account"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        My Account & Orders
                      </Link>

                      <Link
                        to="/orders/track"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        Track Shipment
                      </Link>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 border-t border-gray-100 font-medium"
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs font-bold text-[#1E40AF] hover:bg-blue-50"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        Create Account
                      </Link>
                      <Link
                        to="/orders/track"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-gray-700 hover:bg-gray-50"
                      >
                        Track Order
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block px-4 py-2 text-xs text-gray-500 hover:bg-gray-50 border-t border-gray-100"
                      >
                        Admin Portal
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-gray-700 hover:text-[#1E40AF] hover:bg-gray-100 rounded-md"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3">
          <div className="space-y-1">
            {mainCategories.map((cat) => (
              <Link
                key={cat.name}
                to={cat.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 text-xs font-semibold text-gray-800 hover:bg-gray-100 rounded-md"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2 text-xs font-semibold">
            <Link
              to="/orders/track"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 text-gray-700 hover:bg-gray-100 rounded-md"
            >
              Track Order
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 text-gray-700 hover:bg-gray-100 rounded-md"
            >
              Contact Support
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 text-[#1E40AF] font-bold hover:bg-blue-50 rounded-md"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Full-Screen Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center pt-16 px-4">
          <div className="bg-white rounded-lg border border-gray-200 max-w-2xl w-full p-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 border-b border-gray-200 pb-3">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by title, category, or brand..."
                className="w-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            {/* Quick Results */}
            <div className="max-h-80 overflow-y-auto">
              {searching ? (
                <p className="text-xs text-gray-400 py-4 text-center">Searching...</p>
              ) : searchResults.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {searchResults.map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between py-2.5 px-2 hover:bg-gray-50 rounded-md"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=80'}
                          alt=""
                          className="w-10 h-10 object-cover rounded-md bg-gray-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-gray-900 truncate">{prod.name}</p>
                          <p className="text-[11px] text-gray-500">{prod.brand}</p>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-[#1E40AF] shrink-0">
                        {formatPrice(prod.basePrice)}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : searchQuery.trim() ? (
                <p className="text-xs text-gray-500 py-4 text-center">No products found matching "{searchQuery}".</p>
              ) : (
                <div className="py-2">
                  <p className="text-[11px] font-bold text-gray-400 uppercase mb-2">Popular Searches:</p>
                  <div className="flex flex-wrap gap-2">
                    {['MagSafe', 'iPhone 15 Case', 'GaN Charger', 'Power Bank', 'Apple Watch Strap', 'USB-C Cable'].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setSearchQuery(term);
                          navigate(`/shop?search=${encodeURIComponent(term)}`);
                          setSearchOpen(false);
                        }}
                        className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs rounded-md"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { ProductDTO } from '@shared/types';
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

interface ProductCardProps {
  product: ProductDTO;
  onQuickView?: (product: ProductDTO) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView }) => {
  const { addItem, isAdding } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const isFavorited = isInWishlist(product.id);
  const primaryImage =
    product.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500&q=80';

  const isOutOfStock = product.stockQuantity <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addItem(product.id, 1, product.variants?.[0]?.id);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleOpenQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  return (
    <div className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col justify-between">
      {/* Product Image & Badges */}
      <div className="relative aspect-square bg-[#F8F9FA] p-4 flex items-center justify-center overflow-hidden border-b border-gray-100">
        <Link to={`/product/${product.slug}`} className="w-full h-full flex items-center justify-center">
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        </Link>

        {/* Status Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {isOutOfStock ? (
            <span className="px-2 py-0.5 bg-gray-800 text-white text-[10px] font-bold rounded">
              SOLD OUT
            </span>
          ) : product.isBestSeller ? (
            <span className="px-2 py-0.5 bg-[#EA580C] text-white text-[10px] font-bold rounded">
              HOT
            </span>
          ) : product.compareAtPrice && product.compareAtPrice > product.basePrice ? (
            <span className="px-2 py-0.5 bg-[#DC2626] text-white text-[10px] font-bold rounded">
              SALE
            </span>
          ) : product.isNewArrival ? (
            <span className="px-2 py-0.5 bg-[#1E40AF] text-white text-[10px] font-bold rounded">
              NEW
            </span>
          ) : null}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          aria-label={isFavorited ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded bg-white border border-gray-200 transition-colors z-10 ${
            isFavorited ? 'text-red-500 border-red-200' : 'text-gray-400 hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500' : ''}`} />
        </button>

        {/* Quick View Button */}
        {onQuickView && (
          <button
            onClick={handleOpenQuickView}
            aria-label="Quick preview"
            className="absolute bottom-2.5 right-2.5 p-1.5 rounded bg-white border border-gray-200 text-gray-500 hover:text-[#1E40AF] transition-colors z-10"
          >
            <Eye className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Product Information */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-medium text-gray-400 uppercase">
            {product.category?.name || product.brand}
          </p>

          <h3 className="font-bold text-xs text-gray-900 line-clamp-2 mt-0.5 hover:text-[#1E40AF]">
            <Link to={`/product/${product.slug}`}>{product.name}</Link>
          </h3>

          {/* Star Rating */}
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-gray-500">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.round(product.rating || 4.8)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span>({product.reviewCount || 12})</span>
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
          <div>
            <span className="font-bold text-sm text-gray-900">
              {formatPrice(product.basePrice)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.basePrice && (
              <span className="block text-[11px] text-gray-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || isAdding}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1 ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-[#1E40AF] hover:bg-[#1E3A8A] text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isOutOfStock ? 'Sold' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

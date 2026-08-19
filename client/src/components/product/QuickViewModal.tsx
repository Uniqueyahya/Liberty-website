import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, ShoppingBag, Heart, Check, ArrowRight } from 'lucide-react';
import { ProductDTO, ProductVariantDTO } from '@shared/types';
import { formatPrice } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

interface QuickViewModalProps {
  product: ProductDTO;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addItem, isAdding } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [selectedVariant, setSelectedVariant] = useState<ProductVariantDTO | null>(
    product.variants?.[0] || null
  );
  const [selectedImage, setSelectedImage] = useState<string>(
    product.images?.[0]?.url || 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600'
  );
  const [quantity, setQuantity] = useState<number>(1);

  const isFavorited = isInWishlist(product.id);
  const currentPrice = selectedVariant ? selectedVariant.price : product.basePrice;
  const isOutOfStock = product.stockQuantity <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(product.id, quantity, selectedVariant?.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      {/* Solid Dim Backdrop */}
      <div className="fixed inset-0 bg-black/60" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-lg max-w-3xl w-full p-6 border border-gray-200 z-10">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="aspect-square bg-[#F8F9FA] rounded-md p-4 flex items-center justify-center border border-gray-100">
              <img
                src={selectedImage}
                alt={product.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setSelectedImage(img.url)}
                    className={`w-14 h-14 rounded-md border p-1 bg-white shrink-0 ${
                      selectedImage === img.url
                        ? 'border-[#1E40AF]'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#1E40AF] uppercase">
                {product.brand} - {product.category?.name}
              </span>

              <h2 className="font-bold text-lg text-gray-900 leading-snug">
                {product.name}
              </h2>

              {/* Star Rating */}
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(product.rating || 4.8)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span>({product.reviewCount || 12} reviews)</span>
                <span className="text-gray-300">|</span>
                <span className="font-mono text-gray-400">SKU: {product.sku}</span>
              </div>

              {/* Price */}
              <div className="pt-2 flex items-baseline gap-2">
                <span className="font-bold text-xl text-gray-900">
                  {formatPrice(currentPrice)}
                </span>
                {product.compareAtPrice && product.compareAtPrice > currentPrice && (
                  <span className="text-xs text-gray-400 line-through">
                    {formatPrice(product.compareAtPrice)}
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-600 leading-relaxed pt-1">
                {product.shortDescription || product.description.substring(0, 150) + '...'}
              </p>

              {/* Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <span className="text-xs font-bold text-gray-800">Select Option:</span>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                          selectedVariant?.id === v.id
                            ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {v.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-gray-200 rounded-md">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 text-xs font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-gray-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 text-xs font-bold"
                  >
                    +
                  </button>
                </div>

                {/* Add to Bag */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || isAdding}
                  className="flex-1 py-2.5 px-4 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'Out of Stock' : 'Add to Shopping Bag'}</span>
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`p-2.5 rounded-md border ${
                    isFavorited ? 'border-red-200 text-red-500' : 'border-gray-200 text-gray-500 hover:text-red-500'
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-red-500' : ''}`} />
                </button>
              </div>

              <div className="flex justify-between items-center text-xs text-gray-500 pt-1">
                <span>Stock: {product.stockQuantity > 0 ? `${product.stockQuantity} units available` : 'Sold out'}</span>
                <Link
                  to={`/product/${product.slug}`}
                  onClick={onClose}
                  className="font-bold text-[#1E40AF] hover:underline flex items-center gap-1"
                >
                  <span>Full product page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

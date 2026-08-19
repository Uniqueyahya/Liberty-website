import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowLeft } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

export const WishlistPage: React.FC = () => {
  const { wishlist, removeFromWishlist, clearWishlist, itemCount } = useWishlist();
  const { addItem } = useCart();

  const items = wishlist?.items || [];

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto text-gray-400">
          <Heart className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Your Wishlist is Empty</h1>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Save your favorite chargers, MagSafe docks, and phone accessories for later.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#1E40AF] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1E3A8A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Explore Products</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="font-extrabold text-2xl text-gray-900">
            My Saved Wishlist ({itemCount} items)
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Keep track of items you want to purchase
          </p>
        </div>

        <button
          onClick={clearWishlist}
          className="text-xs font-medium text-gray-500 hover:text-red-600"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item) => {
          const p = item.product;
          if (!p) return null;
          const img =
            p.images?.[0]?.url ||
            'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=500';

          return (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="aspect-square bg-[#F8F9FA] rounded-md p-3 flex items-center justify-center relative border border-gray-100">
                  <img src={img} alt={p.name} className="max-h-full max-w-full object-contain" />
                  <button
                    onClick={() => removeFromWishlist(p.id)}
                    className="absolute top-2 right-2 p-1.5 bg-white border border-gray-200 text-gray-400 hover:text-red-500 rounded"
                    title="Remove"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">{p.brand}</p>
                  <h3 className="font-bold text-xs text-gray-900 line-clamp-2 hover:text-[#1E40AF]">
                    <Link to={`/product/${p.slug}`}>{p.name}</Link>
                  </h3>
                  <p className="font-bold text-sm text-[#1E40AF] mt-1">{formatPrice(p.basePrice)}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  addItem(p.id, 1);
                  removeFromWishlist(p.id);
                }}
                disabled={p.stockQuantity <= 0}
                className="mt-4 w-full py-2.5 px-3 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 disabled:bg-gray-200 disabled:text-gray-400"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{p.stockQuantity <= 0 ? 'Out of Stock' : 'Move to Bag'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

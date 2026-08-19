import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';

export const CartDrawer: React.FC = () => {
  const { cart, isOpen, closeCart, updateItemQuantity, removeItem, totalItems } = useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;

  const handleCheckoutRedirect = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Solid Dim Backdrop */}
      <div className="absolute inset-0 bg-black/60 transition-opacity" onClick={closeCart} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-gray-200 flex flex-col">
          {/* Header */}
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#1E40AF]" />
              <h2 className="font-bold text-sm text-gray-900">
                Shopping Bag ({totalItems})
              </h2>
            </div>
            <button
              onClick={closeCart}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-md"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
                <p className="text-sm font-bold text-gray-900">Your shopping bag is empty</p>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Browse our high-performance chargers, MagSafe cases, and electronics.
                </p>
                <button
                  onClick={() => {
                    closeCart();
                    navigate('/shop');
                  }}
                  className="mt-2 px-5 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white text-xs font-bold uppercase"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {items.map((item) => {
                  const img =
                    item.product?.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=100';

                  return (
                    <div key={item.id} className="py-3.5 flex gap-3">
                      <img
                        src={img}
                        alt={item.product?.name || 'Product'}
                        className="w-16 h-16 object-contain rounded-md bg-[#F8F9FA] p-1 border border-gray-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-xs text-gray-900 truncate">
                            {item.product?.name}
                          </h4>
                          {item.variant && (
                            <p className="text-[11px] text-gray-500">{item.variant.title}</p>
                          )}
                          <p className="font-bold text-xs text-[#1E40AF] mt-0.5">
                            {formatPrice(item.unitPrice || item.product?.basePrice || 0)}
                          </p>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center border border-gray-200 rounded">
                            <button
                              onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                              className="px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100"
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-bold text-gray-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                              className="px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1 text-gray-400 hover:text-red-600 rounded"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer Summary */}
          {items.length > 0 && (
            <div className="p-5 border-t border-gray-200 bg-[#F9FAFB] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-bold text-base text-gray-900">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-[11px] text-gray-500">
                Delivery and discount coupons calculated during checkout.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="py-2.5 px-3 rounded-md border border-gray-300 hover:bg-gray-100 text-center font-bold text-xs text-gray-800 uppercase"
                >
                  View Cart
                </Link>

                <button
                  onClick={handleCheckoutRedirect}
                  className="py-2.5 px-3 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <span>Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

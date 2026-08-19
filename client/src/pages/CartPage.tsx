import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, ArrowLeft, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export const CartPage: React.FC = () => {
  const { cart, updateItemQuantity, removeItem, clearCart, totalItems } = useCart();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const items = cart?.items || [];
  const subtotal = cart?.subtotal || 0;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = couponCode.trim().toUpperCase();
    if (!clean) return;

    if (clean === 'LIBERTY10') {
      const disc = Math.round(subtotal * 0.1);
      setDiscountAmount(disc);
      setAppliedCoupon('LIBERTY10 (10% OFF)');
      success('Promo code LIBERTY10 applied: 10% Discount');
    } else if (clean === 'WELCOME5K') {
      if (subtotal >= 30000) {
        setDiscountAmount(5000);
        setAppliedCoupon('WELCOME5K (₦5,000 OFF)');
        success('Promo code WELCOME5K applied: ₦5,000 Discount');
      } else {
        error('Coupon WELCOME5K requires minimum order of ₦30,000');
      }
    } else if (clean === 'FREESHIP') {
      setAppliedCoupon('FREESHIP (Free Delivery)');
      success('Promo code FREESHIP applied');
    } else {
      error('Invalid promo coupon code');
    }
  };

  const finalTotal = Math.max(0, subtotal - discountAmount);

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-white border border-gray-200 rounded-full flex items-center justify-center mx-auto text-gray-400">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Your Shopping Bag is Empty</h1>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Explore our certified chargers, MagSafe phone cases, and electronic accessories.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#1E40AF] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#1E3A8A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Explore Catalog</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Title */}
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Shopping Bag ({totalItems} items)
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Review your items before proceeding to secure checkout
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Items Table (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-lg p-6 space-y-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-400 uppercase font-bold">
                  <th className="pb-3">Product</th>
                  <th className="pb-3">Unit Price</th>
                  <th className="pb-3">Quantity</th>
                  <th className="pb-3 text-right">Subtotal</th>
                  <th className="pb-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item) => {
                  const img =
                    item.product?.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=100';

                  return (
                    <tr key={item.id}>
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={img}
                            alt=""
                            className="w-14 h-14 object-contain rounded-md bg-[#F8F9FA] p-1 border border-gray-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <Link
                              to={`/product/${item.product?.slug}`}
                              className="font-bold text-xs text-gray-900 hover:text-[#1E40AF]"
                            >
                              {item.product?.name}
                            </Link>
                            {item.variant && (
                              <p className="text-[11px] text-gray-500">{item.variant.title}</p>
                            )}
                            <p className="text-[10px] font-mono text-gray-400">SKU: {item.product?.sku}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 font-bold text-gray-800">
                        {formatPrice(item.unitPrice || item.product?.basePrice || 0)}
                      </td>

                      <td className="py-4">
                        <div className="flex items-center border border-gray-200 rounded w-fit">
                          <button
                            onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                            className="px-2.5 py-1 text-gray-600 hover:bg-gray-100 font-bold"
                          >
                            -
                          </button>
                          <span className="px-3 font-bold text-gray-900">{item.quantity}</span>
                          <button
                            onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                            className="px-2.5 py-1 text-gray-600 hover:bg-gray-100 font-bold"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td className="py-4 text-right font-bold text-gray-900">
                        {formatPrice((item.unitPrice || item.product?.basePrice || 0) * item.quantity)}
                      </td>

                      <td className="py-4 text-right">
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-gray-100 text-xs">
            <Link to="/shop" className="text-[#1E40AF] font-bold hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>

            <button
              onClick={clearCart}
              className="text-gray-500 hover:text-red-600 font-medium"
            >
              Clear Bag
            </button>
          </div>
        </div>

        {/* Right Column: Order Summary & Coupon (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
            <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
              Order Summary
            </h2>

            {/* Coupon Code Input */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs font-bold text-gray-700">Promo Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. LIBERTY10"
                  className="w-full text-xs p-2.5 rounded-md border border-gray-200 uppercase font-mono focus:outline-none focus:border-[#1E40AF]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-md bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs uppercase"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <p className="text-[11px] text-green-700 font-bold flex items-center gap-1">
                  <Tag className="w-3 h-3" />
                  <span>Applied: {appliedCoupon}</span>
                </p>
              )}
            </form>

            <div className="space-y-2.5 text-xs text-gray-600 pt-3 border-t border-gray-100">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold text-gray-900">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-green-700 font-bold">
                  <span>Discount:</span>
                  <span>- {formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Estimated Delivery:</span>
                <span className="text-gray-500">Calculated at Checkout</span>
              </div>

              <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-3 border-t border-gray-200">
                <span>Total:</span>
                <span className="text-base text-[#1E40AF]">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-6 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center text-[11px] text-gray-500 pt-1">
              Secured with Zzipi Payments - Nationwide Delivery Across Nigeria
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

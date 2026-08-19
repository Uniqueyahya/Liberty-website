import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  CreditCard,
  Truck,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Tag,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { formatPrice } from '../utils/formatters';
import { NIGERIAN_STATES } from '@shared/constants';

export const CheckoutPage: React.FC = () => {
  const { cart, totalItems, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  // Form states
  const [fullName, setFullName] = useState(
    user ? `${user.firstName} ${user.lastName}` : ''
  );
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Lekki');
  const [state, setState] = useState('Lagos');
  const [customerNotes, setCustomerNotes] = useState('');

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState<any>(null);
  const [calculating, setCalculating] = useState<boolean>(false);
  const [orderSummary, setOrderSummary] = useState<any>(null);
  const [submittingOrder, setSubmittingOrder] = useState<boolean>(false);

  // Recalculate order totals whenever state or coupon changes
  const calculateTotals = async () => {
    try {
      setCalculating(true);
      const res = await api.post('/orders/calculate', {
        shippingAddress: { state, city },
        couponCode: couponCode || undefined,
      });
      if (res.data.data) {
        setOrderSummary(res.data.data);
      }
    } catch (err: any) {
      console.error('Calculation error:', err);
    } finally {
      setCalculating(false);
    }
  };

  useEffect(() => {
    if (cart?.items && cart.items.length > 0) {
      calculateTotals();
    }
  }, [state, cart]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    try {
      setCalculating(true);
      const res = await api.post('/orders/calculate', {
        shippingAddress: { state, city },
        couponCode: couponCode.trim().toUpperCase(),
      });
      if (res.data.data) {
        setOrderSummary(res.data.data);
        if (res.data.data.discountTotal > 0) {
          success(`Coupon applied: -${formatPrice(res.data.data.discountTotal)}`);
        } else {
          error('Coupon code is invalid or does not meet criteria');
        }
      }
    } catch (err: any) {
      error(err.message || 'Failed to apply coupon');
    } finally {
      setCalculating(false);
    }
  };

  const handleCreateOrderAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart?.items || cart.items.length === 0) {
      error('Your shopping bag is empty');
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim() || !street.trim()) {
      error('Please fill in all required shipping fields');
      return;
    }

    try {
      setSubmittingOrder(true);
      const shippingAddress = {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        street: street.trim(),
        landmark: landmark.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: '100001',
      };

      const payload = {
        shippingAddress,
        couponCode: couponCode.trim() || undefined,
        customerNotes: customerNotes.trim() || undefined,
      };

      // 1. Create order
      const orderRes = await api.post('/orders', payload);
      const order = orderRes.data.data.order;

      // 2. Initialize Zzipi Payment Gateway
      const paymentRes = await api.post('/payments/initialize', {
        orderId: order.id,
      });

      const checkoutUrl = paymentRes.data.data.checkoutUrl;
      clearCart();

      // Redirect customer to Zzipi Gateway
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        navigate(`/order-success?orderNumber=${order.orderNumber}`);
      }
    } catch (err: any) {
      error(err.message || 'Failed to create order. Please check your details.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const items = cart?.items || [];
  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-gray-900">Your Shopping Bag is Empty</h1>
        <p className="text-xs text-gray-500">Please add items to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="inline-block px-6 py-2.5 rounded-md bg-[#1E40AF] text-white text-xs font-bold uppercase">
          Back to Shop
        </Link>
      </div>
    );
  }

  const subtotal = orderSummary?.subtotal || cart?.subtotal || 0;
  const discountTotal = orderSummary?.discountTotal || 0;
  const shippingCost = orderSummary?.shippingCost || 2500;
  const grandTotal = orderSummary?.totalAmount || (subtotal - discountTotal + shippingCost);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Checkout Title */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-200">
        <div>
          <h1 className="font-extrabold text-2xl text-gray-900">
            Secure Checkout
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Fast nationwide fulfillment & payment secured with Zzipi
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-gray-700 bg-gray-100 px-3 py-1.5 rounded-md">
          <Lock className="w-4 h-4 text-[#1E40AF]" />
          <span>SSL 256-bit Encryption</span>
        </div>
      </div>

      <form onSubmit={handleCreateOrderAndPay} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Shipping & Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-5">
            <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#1E40AF]" />
              <span>1. Delivery Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Babatunde Adeleke"
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 08031234567"
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="House number, Street name, Estate / Area"
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g. Beside Zenith Bank"
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  City / Town *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Ikeja / Lekki / Wuse"
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  State in Nigeria *
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF] bg-white font-medium text-gray-900"
                >
                  {NIGERIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-gray-500 mt-1">
                  Delivery fee is dynamically adjusted according to your state ({state}: {formatPrice(shippingCost)}).
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Order / Courier Delivery Instructions
                </label>
                <textarea
                  rows={2}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Optional delivery notes or recipient alternative contact..."
                  className="w-full text-xs p-3 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
            </div>
          </div>

          {/* Payment Gateway Info Card */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3">
            <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#1E40AF]" />
              <span>2. Payment Method</span>
            </h2>

            <div className="p-4 rounded-md border border-blue-200 bg-blue-50/50 flex items-start gap-3">
              <input
                type="radio"
                name="paymentMethod"
                id="zzipi"
                checked
                readOnly
                className="mt-1 text-[#1E40AF]"
              />
              <label htmlFor="zzipi" className="text-xs space-y-1">
                <p className="font-bold text-gray-900">Zzipi Payment Gateway (Cards, Bank Transfer, USSD)</p>
                <p className="text-gray-600">
                  Direct debit card (Mastercard, Visa, Verve), instant bank transfer, or USSD payment. You will be redirected to complete your payment securely.
                </p>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Review (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
            <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
              Order Summary ({items.length} items)
            </h2>

            {/* Items List Snapshot */}
            <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.product?.images?.[0]?.url || 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=80'}
                      alt=""
                      className="w-10 h-10 object-contain rounded bg-[#F8F9FA] p-1 border border-gray-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 truncate">{item.product?.name}</p>
                      <p className="text-[11px] text-gray-500">
                        Qty: {item.quantity} {item.variant ? `• ${item.variant.title}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-gray-900 shrink-0">
                    {formatPrice((item.unitPrice || item.product?.basePrice || 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code Input */}
            <div className="pt-3 border-t border-gray-100">
              <label className="block text-xs font-bold text-gray-700 mb-1">Coupon Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. LIBERTY10"
                  className="w-full text-xs p-2.5 rounded-md border border-gray-200 uppercase font-mono focus:outline-none focus:border-[#1E40AF]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={calculating}
                  className="px-4 py-2 rounded-md bg-gray-900 hover:bg-gray-800 text-white font-bold text-xs uppercase"
                >
                  {calculating ? '...' : 'Apply'}
                </button>
              </div>
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 text-xs text-gray-600 pt-3 border-t border-gray-100">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-bold text-gray-900">{formatPrice(subtotal)}</span>
              </div>

              {discountTotal > 0 && (
                <div className="flex justify-between text-green-700 font-bold">
                  <span>Discount Total:</span>
                  <span>- {formatPrice(discountTotal)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Delivery to {state}:</span>
                <span className="font-bold text-gray-900">{formatPrice(shippingCost)}</span>
              </div>

              <div className="flex justify-between text-sm font-extrabold text-gray-900 pt-3 border-t border-gray-200">
                <span>Total Amount:</span>
                <span className="text-base text-[#1E40AF]">{formatPrice(grandTotal)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submittingOrder || calculating}
              className="w-full py-3.5 px-6 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submittingOrder ? 'Processing Order...' : `Pay ${formatPrice(grandTotal)} via Zzipi`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center text-[11px] text-gray-500 pt-1">
              Guaranteed secure checkout with instant order confirmation.
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

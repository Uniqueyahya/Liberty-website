import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, ArrowRight, Printer, MapPin, Truck } from 'lucide-react';
import { api } from '../services/api';
import { formatPrice, formatDate } from '../utils/formatters';

export const OrderSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const orderNumber = searchParams.get('orderNumber') || searchParams.get('reference') || '';
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderNumber) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get(`/orders/${orderNumber}`);
        if (res.data.data?.order) {
          setOrder(res.data.data.order);
        }
      } catch (err) {
        console.error('Failed to load order receipt:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderNumber]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Confirmation Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 text-center space-y-3">
        <div className="w-12 h-12 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <h1 className="font-extrabold text-2xl text-gray-900">
          Payment Confirmed
        </h1>

        <p className="text-xs text-gray-600 max-w-md mx-auto">
          Thank you for shopping with Liberty Electronics. Your order has been placed and is now queued for fulfillment and dispatch.
        </p>

        <div className="inline-block bg-[#F8F9FA] border border-gray-200 px-4 py-2 rounded font-mono text-xs text-gray-900 font-bold">
          Order Number: {order?.orderNumber || orderNumber || 'LE-2026-CONFIRMED'}
        </div>
      </div>

      {/* Order Receipt Details */}
      {order && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900">
              Order Receipt
            </h2>
            <button
              onClick={() => window.print()}
              className="text-xs font-bold text-[#1E40AF] hover:underline flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>

          {/* Items */}
          <div className="divide-y divide-gray-100">
            {order.items?.map((item: any) => (
              <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-gray-900">{item.productSnapshot?.title}</p>
                  <p className="text-gray-500 text-[11px]">
                    Qty: {item.quantity} {item.productSnapshot?.variantTitle ? `• ${item.productSnapshot.variantTitle}` : ''}
                  </p>
                </div>
                <span className="font-bold text-gray-900">{formatPrice(item.totalPrice)}</span>
              </div>
            ))}
          </div>

          {/* Shipping & Payment Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100 text-xs bg-[#F9FAFB] p-4 rounded-md">
            <div>
              <p className="font-bold text-gray-900 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#1E40AF]" />
                <span>Shipping Address:</span>
              </p>
              <p className="text-gray-700">{order.shippingAddress?.fullName}</p>
              <p className="text-gray-600">{order.shippingAddress?.phone}</p>
              <p className="text-gray-600">
                {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state}
              </p>
            </div>

            <div>
              <p className="font-bold text-gray-900 mb-1 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#1E40AF]" />
                <span>Payment & Delivery:</span>
              </p>
              <p className="text-gray-600">Payment Status: <strong className="text-green-700">PAID (ZZIPI)</strong></p>
              <p className="text-gray-600">Fulfillment: <strong className="text-gray-900">{order.status}</strong></p>
              <p className="text-gray-900 font-bold pt-1">Total Paid: {formatPrice(order.totalAmount)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to={`/orders/track?orderNumber=${order?.orderNumber || orderNumber}`}
          className="w-full sm:w-auto px-6 py-3 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider text-center"
        >
          Track Shipment
        </Link>
        <Link
          to="/shop"
          className="w-full sm:w-auto px-6 py-3 rounded-md bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-xs uppercase tracking-wider text-center"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

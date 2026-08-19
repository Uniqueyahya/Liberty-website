import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, CheckCircle2, Truck, Package, Clock, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { formatPrice, formatDate } from '../utils/formatters';

export const OrderTracking: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialOrderNum = searchParams.get('orderNumber') || '';

  const [orderNumber, setOrderNumber] = useState(initialOrderNum);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchTracking = async (num: string) => {
    if (!num.trim()) return;
    try {
      setLoading(true);
      setErrorMsg(null);
      setSearched(true);
      const res = await api.get(`/orders/${encodeURIComponent(num.trim())}`);
      if (res.data.data?.order) {
        setOrder(res.data.data.order);
      }
    } catch (err: any) {
      setOrder(null);
      setErrorMsg('Order not found. Please check your order reference number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNum) {
      fetchTracking(initialOrderNum);
    }
  }, [initialOrderNum]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderNumber);
  };

  const steps = [
    { key: 'PENDING', label: 'Order Placed' },
    { key: 'CONFIRMED', label: 'Payment Verified' },
    { key: 'PROCESSING', label: 'Packaging at Warehouse' },
    { key: 'SHIPPED', label: 'In Transit with Courier' },
    { key: 'DELIVERED', label: 'Delivered to Customer' },
  ];

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 0;
      case 'CONFIRMED':
        return 1;
      case 'PROCESSING':
        return 2;
      case 'SHIPPED':
        return 3;
      case 'DELIVERED':
        return 4;
      default:
        return 1;
    }
  };

  const currentStep = order ? getStepIndex(order.status) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="font-extrabold text-2xl text-gray-900">
          Track Your Shipment
        </h1>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Enter your Liberty Electronics order number (e.g. LE-20260819-1001) to view real-time delivery milestones.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="bg-white border border-gray-200 rounded-lg p-4 flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Enter Order Reference Number..."
            className="w-full text-xs p-3 pl-9 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF] font-mono font-bold uppercase"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase rounded-md tracking-wider transition-colors"
        >
          {loading ? 'Tracking...' : 'Track'}
        </button>
      </form>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md text-center">
          {errorMsg}
        </div>
      )}

      {/* Tracking Result */}
      {order && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-100 gap-2">
            <div>
              <span className="text-[11px] text-gray-400 uppercase">Order Reference</span>
              <p className="font-mono font-extrabold text-base text-[#1E40AF]">
                {order.orderNumber}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-gray-400 uppercase">Current Status</span>
              <p className="font-bold text-xs uppercase text-gray-900 bg-gray-100 px-2.5 py-1 rounded">
                {order.status}
              </p>
            </div>
          </div>

          {/* Timeline Progress */}
          <div className="space-y-6">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900">
              Delivery Milestones
            </h3>

            <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
              {steps.map((step, idx) => {
                const isCompleted = idx <= currentStep;
                const isCurrent = idx === currentStep;

                return (
                  <div key={step.key} className="relative flex items-start gap-4">
                    <div
                      className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold z-10 ${
                        isCompleted
                          ? 'bg-[#1E40AF] text-white'
                          : 'bg-white border-2 border-gray-300 text-gray-400'
                      }`}
                    >
                      {isCompleted ? '✓' : idx + 1}
                    </div>

                    <div>
                      <p
                        className={`text-xs font-bold ${
                          isCurrent
                            ? 'text-[#1E40AF]'
                            : isCompleted
                            ? 'text-gray-900'
                            : 'text-gray-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {isCompleted
                          ? idx === 0
                            ? `Recorded on ${formatDate(order.createdAt)}`
                            : 'Milestone verified'
                          : 'Pending previous steps'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Shipping Summary */}
          <div className="bg-[#F8F9FA] p-4 rounded-md border border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="font-bold text-gray-900 mb-1">Destination Address:</p>
              <p className="text-gray-700">{order.shippingAddress?.fullName}</p>
              <p className="text-gray-600">
                {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state}
              </p>
            </div>
            <div>
              <p className="font-bold text-gray-900 mb-1">Items In Package:</p>
              <p className="text-gray-700">{order.items?.length} items ({formatPrice(order.totalAmount)})</p>
              <p className="text-gray-500 text-[11px]">Courier: GIG Logistics / DHL Nigeria Express</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

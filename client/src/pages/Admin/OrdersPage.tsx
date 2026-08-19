import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Eye,
  X,
  MapPin,
} from 'lucide-react';
import { api } from '../../services/api';
import { formatPrice, formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export const AdminOrdersPage: React.FC = () => {
  const { success, error } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected Order for Modal
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [newStatus, setNewStatus] = useState<string>('CONFIRMED');
  const [internalNotes, setInternalNotes] = useState<string>('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchQuery) params.set('search', searchQuery);

      const res = await api.get(`/admin/orders?${params.toString()}`);
      if (res.data.data?.orders) {
        setOrders(res.data.data.orders);
      }
    } catch (err: any) {
      error(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, searchQuery]);

  const handleOpenOrderModal = (order: any) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setInternalNotes(order.customerNotes || '');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setUpdatingStatus(true);
      await api.put(`/admin/orders/${selectedOrder.id}/status`, {
        status: newStatus,
        notes: internalNotes,
      });

      success(`Order #${selectedOrder.orderNumber} status updated to ${newStatus}`);
      setSelectedOrder(null);
      fetchOrders();
    } catch (err: any) {
      error(err.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-2xl text-gray-900">
            Orders Management ({orders.length})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Fulfill shipments and manage order statuses
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {['all', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? 'bg-[#1E40AF] text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {st === 'all' ? 'All Orders' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-3 rounded-md border border-gray-200 flex items-center gap-2">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by order reference or customer address..."
          className="w-full text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Order Number</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Delivery State</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-500">
                    No orders found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-gray-50">
                    <td className="p-3.5">
                      <p className="font-mono font-bold text-gray-900">{ord.orderNumber}</p>
                      <p className="text-[10px] text-gray-400">{formatDate(ord.createdAt)}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="font-bold text-gray-800">{ord.shippingAddress?.fullName}</p>
                      <p className="text-gray-400 text-[11px]">{ord.shippingAddress?.phone}</p>
                    </td>
                    <td className="p-3.5 font-medium text-gray-700">{ord.shippingAddress?.state}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          ord.payment?.status === 'SUCCESSFUL'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ord.payment?.status || 'PENDING'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1E40AF] font-bold text-[10px] uppercase">
                        {ord.status}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-gray-900">{formatPrice(ord.totalAmount)}</td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleOpenOrderModal(ord)}
                        className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded ml-auto flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Status Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSelectedOrder(null)} />
          <div className="relative bg-white rounded-lg max-w-2xl w-full p-6 border border-gray-200 z-10 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <span className="text-[11px] text-gray-400">Order Management</span>
                <h2 className="font-mono font-bold text-lg text-[#1E40AF]">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div>
              <h3 className="font-bold uppercase text-gray-900 mb-2">Order Items ({selectedOrder.items?.length})</h3>
              <div className="divide-y divide-gray-100 border border-gray-200 rounded p-2 max-h-40 overflow-y-auto">
                {selectedOrder.items?.map((item: any) => (
                  <div key={item.id} className="p-2 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-gray-900">{item.productSnapshot?.title}</p>
                      <p className="text-gray-400">
                        Qty: {item.quantity} {item.productSnapshot?.variantTitle ? `• ${item.productSnapshot.variantTitle}` : ''}
                      </p>
                    </div>
                    <span className="font-bold text-gray-900">{formatPrice(item.totalPrice)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Address */}
            <div className="grid grid-cols-2 gap-4 bg-[#F8F9FA] p-3 rounded border border-gray-100">
              <div>
                <p className="font-bold text-gray-900">Delivery:</p>
                <p className="text-gray-600">{selectedOrder.shippingAddress?.fullName}</p>
                <p className="text-gray-600">{selectedOrder.shippingAddress?.phone}</p>
                <p className="text-gray-600">
                  {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}
                </p>
              </div>
              <div>
                <p className="font-bold text-gray-900">Payment:</p>
                <p className="text-gray-600 font-mono">Ref: {selectedOrder.payment?.paymentReference || 'ZZIPI-DIRECT'}</p>
                <p className="text-gray-900 font-bold pt-1">Total: {formatPrice(selectedOrder.totalAmount)}</p>
              </div>
            </div>

            {/* Status Update Form */}
            <form onSubmit={handleUpdateStatus} className="space-y-3 pt-2 border-t border-gray-100">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Update Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2.5 rounded-md border border-gray-200 bg-white"
                >
                  <option value="PENDING">PENDING - Awaiting Payment / Review</option>
                  <option value="CONFIRMED">CONFIRMED - Payment Verified</option>
                  <option value="PROCESSING">PROCESSING - Packaging in Warehouse</option>
                  <option value="SHIPPED">SHIPPED - In Transit with Courier</option>
                  <option value="DELIVERED">DELIVERED - Customer Received</option>
                  <option value="CANCELLED">CANCELLED - Order Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Tracking Note / Courier Info</label>
                <input
                  type="text"
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  placeholder="e.g. Courier Waybill #LAG-09283"
                  className="w-full p-2.5 rounded-md border border-gray-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 font-bold"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="px-5 py-2 rounded-md bg-[#1E40AF] text-white font-bold uppercase"
                >
                  {updatingStatus ? 'Updating...' : 'Save Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

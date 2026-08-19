import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, User, MapPin, LogOut, ChevronRight, Package, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatPrice, formatDate } from '../../utils/formatters';

export const AccountPage: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'profile'>('orders');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/account');
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoadingOrders(true);
        const res = await api.get('/orders/my-orders');
        if (res.data.data?.orders) {
          setOrders(res.data.data.orders);
        }
      } catch (err) {
        console.error('Failed to load user orders:', err);
      } finally {
        setLoadingOrders(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-[#1E40AF] text-white font-extrabold text-xl rounded-md flex items-center justify-center">
            {user.firstName[0]}
          </div>
          <div>
            <h1 className="font-extrabold text-xl text-gray-900">
              {user.firstName} {user.lastName}
            </h1>
            <p className="text-xs text-gray-500">{user.email} • {user.phone}</p>
          </div>
        </div>

        <button
          onClick={logout}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-md flex items-center gap-1.5 w-fit"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Navigation Sidebar (3 cols) */}
        <aside className="md:col-span-3 space-y-2">
          <div className="bg-white border border-gray-200 rounded-lg p-3 space-y-1 text-xs font-bold">
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full text-left px-3 py-2.5 rounded-md flex items-center justify-between ${
                activeTab === 'orders'
                  ? 'bg-blue-50 text-[#1E40AF]'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>My Orders</span>
              </div>
              <span className="text-gray-400 font-normal">({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full text-left px-3 py-2.5 rounded-md flex items-center gap-2 ${
                activeTab === 'profile'
                  ? 'bg-blue-50 text-[#1E40AF]'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Account Details</span>
            </button>
          </div>
        </aside>

        {/* Content Area (9 cols) */}
        <main className="md:col-span-9 space-y-4">
          {activeTab === 'orders' ? (
            <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
              <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
                Order History
              </h2>

              {loadingOrders ? (
                <div className="py-12 text-center text-xs text-gray-400">Loading orders...</div>
              ) : orders.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Package className="w-10 h-10 text-gray-300 mx-auto" />
                  <p className="font-bold text-xs text-gray-900">No orders placed yet</p>
                  <p className="text-xs text-gray-500">Your placed orders will appear here for easy tracking.</p>
                  <Link
                    to="/shop"
                    className="inline-block px-5 py-2 bg-[#1E40AF] text-white text-xs font-bold uppercase rounded-md"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 border border-gray-200 rounded-md space-y-3 text-xs"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-gray-100 gap-1">
                        <div>
                          <span className="font-mono font-bold text-gray-900">{ord.orderNumber}</span>
                          <span className="text-gray-400 text-[11px] ml-2">{formatDate(ord.createdAt)}</span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded bg-blue-50 text-[#1E40AF] font-bold text-[10px] uppercase w-fit">
                          {ord.status}
                        </span>
                      </div>

                      <div className="space-y-1">
                        {ord.items?.map((item: any) => (
                          <div key={item.id} className="flex justify-between text-gray-700">
                            <span>
                              {item.quantity}x {item.productSnapshot?.title}
                            </span>
                            <span className="font-bold text-gray-900">
                              {formatPrice(item.totalPrice)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                        <span className="font-bold text-gray-900">Total: {formatPrice(ord.totalAmount)}</span>
                        <Link
                          to={`/orders/track?orderNumber=${ord.orderNumber}`}
                          className="text-[#1E40AF] font-bold hover:underline"
                        >
                          Track Package →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-4 text-xs">
              <h2 className="font-bold text-sm text-gray-900 uppercase tracking-wider pb-3 border-b border-gray-100">
                Personal Profile
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                <div>
                  <label className="block text-gray-500 mb-1">First Name</label>
                  <input
                    type="text"
                    readOnly
                    value={user.firstName}
                    className="w-full p-2.5 rounded-md border border-gray-200 bg-gray-50 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1">Last Name</label>
                  <input
                    type="text"
                    readOnly
                    value={user.lastName}
                    className="w-full p-2.5 rounded-md border border-gray-200 bg-gray-50 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-gray-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    readOnly
                    value={user.email}
                    className="w-full p-2.5 rounded-md border border-gray-200 bg-gray-50 font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-gray-500 mb-1">Phone</label>
                  <input
                    type="text"
                    readOnly
                    value={user.phone || ''}
                    className="w-full p-2.5 rounded-md border border-gray-200 bg-gray-50 font-bold"
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

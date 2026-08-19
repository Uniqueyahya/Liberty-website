import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../../services/api';
import { formatPrice, formatDate } from '../../utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/dashboard');
        if (res.data.data) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[#1E40AF] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const recentOrders = data?.recentOrders || [];
  const topProducts = data?.topProducts || [];
  const categoriesBreakdown = data?.categoriesBreakdown || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-2xl text-gray-900">
            Store Performance Overview
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Commercial sales metrics, active orders, and inventory status
          </p>
        </div>

        <div className="flex gap-2">
          <Link
            to="/admin/products"
            className="px-4 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Add Product
          </Link>
          <Link
            to="/admin/inventory"
            className="px-4 py-2 rounded-md bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Manage Stock
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Total Sales</span>
          <p className="font-extrabold text-2xl text-gray-900">
            {formatPrice(metrics.totalRevenue || 0)}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
            <span>Today: {formatPrice(metrics.todayRevenue || 0)}</span>
            <span className="font-bold text-gray-900">Month: {formatPrice(metrics.monthRevenue || 0)}</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Total Orders</span>
          <p className="font-extrabold text-2xl text-gray-900">
            {metrics.totalOrders || 0}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
            <span>Pending: <strong>{metrics.pendingOrders || 0}</strong></span>
            <span>Processing: <strong>{metrics.processingOrders || 0}</strong></span>
          </div>
        </div>

        {/* Customers */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Customer Base</span>
          <p className="font-extrabold text-2xl text-gray-900">
            {metrics.totalCustomers || 0}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
            <span>Registered Accounts</span>
            <Link to="/admin/customers" className="text-[#1E40AF] font-bold hover:underline">
              View List →
            </Link>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-red-600">Stock Warnings</span>
          <p className="font-extrabold text-2xl text-red-600">
            {metrics.lowStockCount || 0}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-100">
            <span>Items Below Threshold</span>
            <Link to="/admin/inventory" className="text-red-600 font-bold hover:underline">
              Restock →
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders (7 cols) + Categories (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-lg border border-gray-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900">Recent Customer Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-[#1E40AF] hover:underline">
              View All Orders →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-gray-400 uppercase font-bold border-b border-gray-100">
                  <th className="pb-2.5">Order Number</th>
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">
                      No customer orders yet.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((ord: any) => (
                    <tr key={ord.id} className="hover:bg-gray-50">
                      <td className="py-2.5 font-mono font-bold text-gray-900">
                        <Link to="/admin/orders" className="hover:text-[#1E40AF]">
                          {ord.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 text-gray-600 truncate max-w-[120px]">{ord.customer}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1E40AF] font-bold text-[10px] uppercase">
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-bold text-gray-900">
                        {formatPrice(ord.totalAmount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Categories Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-lg border border-gray-200 space-y-4">
          <h2 className="font-bold text-xs uppercase tracking-wider text-gray-900 pb-3 border-b border-gray-100">
            Categories Breakdown
          </h2>
          <div className="space-y-2">
            {categoriesBreakdown.map((cat: any) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="text-gray-700 font-medium">{cat.name}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 font-bold text-gray-800 text-[11px]">
                  {cat.count} products
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

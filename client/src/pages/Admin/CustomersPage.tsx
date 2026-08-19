import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { formatPrice, formatDate } from '../../utils/formatters';

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/customers');
        if (res.data.data?.customers) {
          setCustomers(res.data.data.customers);
        }
      } catch (err) {
        console.error('Failed to load customers:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Customer Directory ({customers.length})
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Registered customer accounts, orders, and total spending
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Registered</th>
                <th className="p-3.5">Orders</th>
                <th className="p-3.5 text-right">Total Spent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading customer directory...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No registered customers yet.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="p-3.5 font-bold text-gray-900">{c.name}</td>
                    <td className="p-3.5 text-gray-600">{c.email}</td>
                    <td className="p-3.5 text-gray-600">{c.phone || '-'}</td>
                    <td className="p-3.5 text-gray-400">{formatDate(c.createdAt)}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1E40AF] font-bold">
                        {c.orderCount} orders
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-bold text-gray-900">
                      {formatPrice(c.totalSpent || 0)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

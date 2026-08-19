import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export const AdminMessagesPage: React.FC = () => {
  const { success, error } = useToast();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/messages');
      if (res.data.data?.messages) {
        setMessages(res.data.data.messages);
      }
    } catch (err: any) {
      error(err.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleMarkResolved = async (id: string) => {
    try {
      await api.put(`/admin/messages/${id}`, { status: 'RESOLVED', isRead: true });
      success('Inquiry marked as resolved');
      fetchMessages();
    } catch (err: any) {
      error(err.message || 'Failed to update message');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Customer Inquiries ({messages.length})
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Inquiries submitted via the Contact page
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Sender</th>
                <th className="p-3.5">Subject</th>
                <th className="p-3.5">Message</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading inquiries...
                  </td>
                </tr>
              ) : messages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No customer messages yet.
                  </td>
                </tr>
              ) : (
                messages.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="p-3.5">
                      <p className="font-bold text-gray-900">{m.name}</p>
                      <p className="text-gray-400 text-[11px]">{m.email}</p>
                      {m.phone && <p className="text-gray-400 text-[10px]">{m.phone}</p>}
                    </td>
                    <td className="p-3.5 font-semibold text-gray-800">{m.subject}</td>
                    <td className="p-3.5 text-gray-600 max-w-sm">
                      <p className="line-clamp-2">{m.message}</p>
                    </td>
                    <td className="p-3.5 text-gray-400 whitespace-nowrap">{formatDate(m.createdAt)}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                          m.status === 'RESOLVED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {m.status !== 'RESOLVED' && (
                        <button
                          onClick={() => handleMarkResolved(m.id)}
                          className="px-3 py-1 rounded bg-blue-50 text-[#1E40AF] hover:bg-blue-100 font-bold text-xs"
                        >
                          Resolve
                        </button>
                      )}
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

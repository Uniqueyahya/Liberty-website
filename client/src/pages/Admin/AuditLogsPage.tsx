import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { formatDate } from '../../utils/formatters';

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/audit-logs');
        if (res.data.data?.logs) {
          setLogs(res.data.data.logs);
        }
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Admin Security Audit Trail ({logs.length})
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Record of admin operations, stock movements, and store modifications
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Resource</th>
                <th className="p-3.5">User</th>
                <th className="p-3.5">IP Address</th>
                <th className="p-3.5">Details</th>
                <th className="p-3.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading audit trail...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No actions logged yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1E40AF] font-mono font-bold text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3.5 font-semibold text-gray-800">{log.resource}</td>
                    <td className="p-3.5 text-gray-600">
                      {log.user ? `${log.user.firstName} (${log.user.email})` : 'System'}
                    </td>
                    <td className="p-3.5 font-mono text-gray-400 text-[11px]">{log.ipAddress}</td>
                    <td className="p-3.5 font-mono text-[11px] text-gray-500 max-w-xs truncate">
                      {JSON.stringify(log.details)}
                    </td>
                    <td className="p-3.5 text-right text-gray-400 whitespace-nowrap">
                      {formatDate(log.createdAt)}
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

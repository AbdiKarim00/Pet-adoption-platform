'use client';

import { useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { isAxiosError } from 'axios';
import { AuditLog } from '@/types';

export const AuditLogViewer: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 20;

  const fetchAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<{
        logs: AuditLog[];
        total: number;
        page: number;
        limit: number;
      }>(`/api/admin/audit-logs?page=${page}&limit=${limit}`);

      setLogs(response.data.logs);
      setTotalPages(Math.ceil(response.data.total / limit));
    } catch (err: unknown) {
      setError(isAxiosError(err) ? err.response?.data?.error?.message || 'Failed to load audit logs' : 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getActionColor = (action: string) => {
    if (action.includes('approve') || action.includes('create')) {
      return 'text-green-600';
    }
    if (action.includes('reject') || action.includes('delete')) {
      return 'text-red-600';
    }
    if (action.includes('update') || action.includes('modify')) {
      return 'text-blue-600';
    }
    return 'text-gray-600';
  };

  if (loading && logs.length === 0) {
    return (
      <div className="bg-white border-2 border-gray-300 rounded p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Audit Log</h2>
        <div className="text-center text-gray-600">Loading audit logs...</div>
      </div>
    );
  }

  return (
    <div className="bg-white border-2 border-gray-300 rounded p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Audit Log</h2>
        <button
          onClick={fetchAuditLogs}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 border-2 border-gray-400"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-300 rounded p-4 mb-6">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {logs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p className="text-lg">No audit logs found</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full border-2 border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold text-sm">
                    Timestamp
                  </th>
                  <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold text-sm">
                    Admin ID
                  </th>
                  <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold text-sm">
                    Action
                  </th>
                  <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold text-sm">
                    Entity Type
                  </th>
                  <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold text-sm">
                    Entity ID
                  </th>
                  <th className="px-4 py-2 border-2 border-gray-300 text-left font-bold text-sm">
                    IP Address
                  </th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border-2 border-gray-300 text-sm">
                      {formatDate(log.created_at)}
                    </td>
                    <td className="px-4 py-2 border-2 border-gray-300 text-sm font-mono">
                      {log.admin_id.substring(0, 8)}...
                    </td>
                    <td className={`px-4 py-2 border-2 border-gray-300 text-sm font-medium ${getActionColor(log.action)}`}>
                      {log.action}
                    </td>
                    <td className="px-4 py-2 border-2 border-gray-300 text-sm">
                      {log.entity_type || '-'}
                    </td>
                    <td className="px-4 py-2 border-2 border-gray-300 text-sm font-mono">
                      {log.entity_id ? `${log.entity_id.substring(0, 8)}...` : '-'}
                    </td>
                    <td className="px-4 py-2 border-2 border-gray-300 text-sm">
                      {log.ip_address || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1 || loading}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 border-2 border-gray-400"
              >
                Previous
              </button>
              <span className="text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages || loading}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 border-2 border-gray-400"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

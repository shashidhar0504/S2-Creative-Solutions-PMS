// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Logs.jsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Table from '../../components/shared/Table';
import { formatDate, formatTime } from '../../utils/formatters';

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/activity-logs');
        if (res.data.success) {
          setLogs(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching logs', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const columns = [
    { 
      header: 'User', 
      render: (row) => (
        <span className="font-medium text-white">
          {row.actorId ? row.actorId.name : 'System'}
        </span>
      )
    },
    { 
      header: 'Action', 
      render: (row) => (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-dark-bg border border-border text-text-light">
          {row.action.replace(/_/g, ' ')}
        </span>
      )
    },
    { header: 'Target', render: (row) => <span className="text-primary">{row.targetModel || '-'}</span> },
    { header: 'Details', render: (row) => <span className="text-text-muted text-xs font-mono">{row.details}</span> },
    { header: 'IP', render: (row) => <span className="text-text-muted text-xs">{row.ipAddress}</span> },
    { header: 'Date', render: (row) => <span className="text-text-muted text-sm">{formatDate(row.createdAt)} {formatTime(row.createdAt)}</span> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">System Activity Logs</h1>
      </div>

      <div className="glass-card rounded-xl border border-border p-4">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <Table columns={columns} data={logs} emptyMessage="No activity logs found." />
        )}
      </div>
    </div>
  );
};

export default Logs;

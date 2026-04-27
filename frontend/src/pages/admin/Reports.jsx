// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Reports.jsx
import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import { LineChart, BarChart } from '../../components/shared/Chart';

const Reports = () => {
  const [revenueData, setRevenueData] = useState({ labels: [], datasets: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/reports/revenue');
        if (res.data.success) {
          const monthly = res.data.data.monthlyRevenue;
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          
          setRevenueData({
            labels: monthly.map(m => `${months[m._id.month - 1]} ${m._id.year}`),
            datasets: [{
              label: 'Revenue ($)',
              data: monthly.map(m => m.total),
              backgroundColor: '#6C63FF',
              borderRadius: 4
            }]
          });
        }
      } catch (error) {
        console.error('Error fetching reports', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
        <button className="flex items-center gap-2 bg-dark-bg border border-border text-text-light px-4 py-2 rounded-lg hover:bg-border transition-colors">
          <Download size={18} /> Export Data
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl border border-border p-6 h-96">
          <h3 className="text-lg font-semibold text-white mb-4">Monthly Revenue</h3>
          {loading ? (
            <div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
          ) : (
            <BarChart data={revenueData} />
          )}
        </div>
        
        {/* Placeholder for other reports */}
        <div className="glass-card rounded-xl border border-border p-6 h-96 flex flex-col items-center justify-center text-text-muted">
          <p>More detailed reports coming soon.</p>
        </div>
      </div>
    </div>
  );
};

export default Reports;

// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Users, Briefcase, DollarSign, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import { LineChart, DoughnutChart, BarChart } from '../../components/shared/Chart';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="glass-card rounded-xl p-6 border-l-4"
    style={{ borderLeftColor: color }}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-text-muted text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <div className="p-3 rounded-lg" style={{ backgroundColor: `${color}20`, color }}>
        <Icon size={24} />
      </div>
    </div>
  </motion.div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalClients: 0,
    activeProjects: 0,
    totalRevenue: 0,
    pendingInvoices: 0
  });
  
  const [revenueData, setRevenueData] = useState({ labels: [], datasets: [] });
  const [projectStatusData, setProjectStatusData] = useState({ labels: [], datasets: [] });
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [activityRes, revenueRes, projectRes, logsRes] = await Promise.all([
          api.get('/reports/activity'),
          api.get('/reports/revenue'),
          api.get('/reports/projects'),
          api.get('/activity-logs?limit=5')
        ]);

        if (activityRes.data.success) {
          setStats(prev => ({ ...prev, ...activityRes.data.data }));
        }

        if (revenueRes.data.success) {
          setStats(prev => ({ ...prev, totalRevenue: revenueRes.data.data.totalRevenue }));
          
          const monthly = revenueRes.data.data.monthlyRevenue;
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          
          setRevenueData({
            labels: monthly.map(m => `${months[m._id.month - 1]} ${m._id.year}`),
            datasets: [{
              label: 'Revenue',
              data: monthly.map(m => m.total),
              borderColor: '#00D4FF',
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
              fill: true,
              tension: 0.4
            }]
          });
        }

        if (projectRes.data.success) {
          const statuses = projectRes.data.data;
          setProjectStatusData({
            labels: statuses.map(s => s._id.charAt(0).toUpperCase() + s._id.slice(1)),
            datasets: [{
              data: statuses.map(s => s.count),
              backgroundColor: ['#6C63FF', '#00D4FF', '#FFB020', '#10B981'],
              borderWidth: 0
            }]
          });
        }

        if (logsRes.data.success) {
          setRecentLogs(logsRes.data.data);
        }

      } catch (error) {
        console.error('Error fetching dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Clients" value={stats.totalClients} icon={Users} color="#6C63FF" delay={0.1} />
        <StatCard title="Active Projects" value={stats.activeProjects} icon={Briefcase} color="#00D4FF" delay={0.2} />
        <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} icon={DollarSign} color="#10B981" delay={0.3} />
        <StatCard title="Pending Invoices" value={stats.pendingInvoices} icon={Clock} color="#FFB020" delay={0.4} />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}
          className="glass-card rounded-xl p-6 lg:col-span-2 border border-border"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Revenue Overview</h3>
          <div className="h-72">
            {revenueData.labels.length > 0 ? (
              <LineChart data={revenueData} />
            ) : (
              <div className="flex h-full items-center justify-center text-text-muted">No revenue data available</div>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 }}
          className="glass-card rounded-xl p-6 border border-border"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Project Status</h3>
          <div className="h-64 relative">
             {projectStatusData.labels.length > 0 ? (
              <DoughnutChart data={projectStatusData} />
             ) : (
              <div className="flex h-full items-center justify-center text-text-muted">No project data available</div>
             )}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
        className="glass-card rounded-xl border border-border overflow-hidden"
      >
        <div className="p-4 border-b border-border bg-card-bg/50">
          <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
        </div>
        <div className="p-0">
          <ul className="divide-y divide-border">
            {recentLogs.length === 0 ? (
              <li className="p-4 text-center text-text-muted">No recent activity found.</li>
            ) : (
              recentLogs.map((log) => (
                <li key={log._id} className="p-4 hover:bg-white/5 transition-colors flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 mt-1">
                    {log.actorId?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="text-sm text-text-light">
                      <span className="font-semibold text-white">{log.actorId?.name || 'System'}</span> 
                      {' '} {log.action.replace(/_/g, ' ')} {' '}
                      {log.targetModel && <span className="text-primary">{log.targetModel}</span>}
                    </p>
                    <p className="text-xs text-text-muted mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;

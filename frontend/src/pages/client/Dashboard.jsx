// c:\Users\hp\Desktop\S2creation\frontend\src\pages\client\Dashboard.jsx
import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Briefcase, CreditCard, MessageSquare, Bell } from 'lucide-react';
import api from '../../services/api';
import { motion } from 'framer-motion';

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

const ClientDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ projects: 0, pendingInvoices: 0, unreadMessages: 0 });
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [projRes, invRes] = await Promise.all([
          api.get('/projects'),
          api.get('/invoices')
        ]);
        
        let pCount = 0;
        let pList = [];
        if (projRes.data.success) {
          pList = projRes.data.data;
          pCount = pList.length;
        }

        let iCount = 0;
        if (invRes.data.success) {
          iCount = invRes.data.data.filter(inv => inv.status !== 'paid').length;
        }

        setStats({ projects: pCount, pendingInvoices: iCount, unreadMessages: 0 }); // Placeholder for unread msgs

        // Fetch modules for active projects to show progress
        const activeProjects = pList.filter(p => p.status === 'active' || p.status === 'planning');
        const projectsWithModules = await Promise.all(activeProjects.map(async p => {
          try {
            const mRes = await api.get(`/projects/${p._id}/modules`);
            let progress = 0;
            if (mRes.data.success && mRes.data.data.length > 0) {
              const modules = mRes.data.data;
              const totalProgress = modules.reduce((acc, m) => acc + m.progressPercent, 0);
              progress = Math.round(totalProgress / modules.length);
            }
            return { ...p, overallProgress: progress };
          } catch {
            return { ...p, overallProgress: 0 };
          }
        }));

        setProjects(projectsWithModules);
      } catch (error) {
        console.error('Error fetching client dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Welcome back, {user?.name.split(' ')[0]}!</h1>
          <p className="text-text-muted">Here's what's happening with your projects.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="My Projects" value={stats.projects} icon={Briefcase} color="#6C63FF" delay={0.1} />
        <StatCard title="Pending Invoices" value={stats.pendingInvoices} icon={CreditCard} color="#FFB020" delay={0.2} />
        <StatCard title="Unread Messages" value={stats.unreadMessages} icon={MessageSquare} color="#00D4FF" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-white">Active Projects</h3>
          {projects.length === 0 ? (
            <div className="glass-card rounded-xl p-8 border border-border text-center text-text-muted">
              <p>You don't have any active projects right now.</p>
            </div>
          ) : (
            projects.map(project => (
              <motion.div 
                key={project._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card rounded-xl p-6 border border-border"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-white">{project.title}</h4>
                    <p className="text-sm text-text-muted mt-1">{project.description}</p>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${project.status === 'active' ? 'bg-primary/20 text-primary border-primary/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'} uppercase`}>
                    {project.status}
                  </span>
                </div>
                
                <div className="mt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-text-muted font-medium">Overall Progress</span>
                    <span className="text-white font-bold">{project.overallProgress}%</span>
                  </div>
                  <div className="w-full h-3 bg-dark-bg rounded-full overflow-hidden border border-border">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000 relative"
                      style={{ width: `${project.overallProgress}%` }}
                    >
                      <div className="absolute inset-0 bg-white/20"></div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <a href={`/client/projects/${project._id}`} className="text-sm text-primary hover:text-primary-hover font-medium">
                    View Details &rarr;
                  </a>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <div>
          <div className="glass-card rounded-xl border border-border p-6 sticky top-24">
            <h3 className="text-lg font-bold text-white mb-6">Your Team</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 bg-dark-bg/50 border border-border rounded-lg">
                <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-lg">S</div>
                <div>
                  <h4 className="text-white font-medium text-sm">Shashidhar Biradar</h4>
                  <p className="text-text-muted text-xs">Full Stack Developer</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-3 bg-dark-bg/50 border border-border rounded-lg">
                <div className="w-12 h-12 rounded-full bg-accent/20 text-accent flex items-center justify-center font-bold text-lg">S</div>
                <div>
                  <h4 className="text-white font-medium text-sm">Samruddhi Katkar</h4>
                  <p className="text-text-muted text-xs">Data Analyst & Dev</p>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-text-muted text-center italic">
                S2 Creative Solutions is dedicated to delivering excellence for your projects. Reach out via Messages if you need anything!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;

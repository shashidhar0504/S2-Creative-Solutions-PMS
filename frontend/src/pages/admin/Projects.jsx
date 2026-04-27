// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Projects.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Modal from '../../components/shared/Modal';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/formatters';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', clientId: '', status: 'planning', deadline: '', budget: '' });
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      if (res.data.success) setProjects(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await api.get('/admin/clients');
      if (res.data.success) setClients(res.data.data);
    } catch (error) {}
  };

  useEffect(() => {
    fetchProjects();
    fetchClients();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', formData);
      toast.success('Project created successfully');
      setIsModalOpen(false);
      fetchProjects();
      setFormData({ title: '', description: '', clientId: '', status: 'planning', deadline: '', budget: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create project');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'active': return 'bg-primary/20 text-primary border-primary/30';
      case 'completed': return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'on-hold': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    }
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.clientId?.name && p.clientId.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Projects Board</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={18} />
          <span>New Project</span>
        </button>
      </div>

      <div className="flex items-center gap-2 bg-dark-bg/50 border border-border rounded-lg px-3 py-2 w-full max-w-md focus-within:border-primary transition-colors">
        <Search size={18} className="text-text-muted" />
        <input 
          type="text" 
          placeholder="Search projects or clients..." 
          className="bg-transparent border-none focus:outline-none text-white w-full text-sm placeholder-text-muted"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map(project => (
            <div key={project._id} className="glass-card rounded-xl border border-border overflow-hidden flex flex-col glass-card-hover cursor-pointer" onClick={() => navigate(`/admin/projects/${project._id}`)}>
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusColor(project.status)} uppercase tracking-wider`}>
                    {project.status.replace('-', ' ')}
                  </span>
                  {project.deadline && (
                    <span className="text-xs text-text-muted bg-dark-bg/50 px-2 py-1 rounded">
                      Due: {formatDate(project.deadline)}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{project.title}</h3>
                <p className="text-sm text-text-muted line-clamp-2 mb-4">{project.description || 'No description provided.'}</p>
                
                <div className="flex items-center gap-2 mt-auto pt-4 border-t border-border">
                  <div className="w-6 h-6 rounded-full bg-border flex items-center justify-center text-xs font-bold text-text-light overflow-hidden">
                    {project.clientId?.avatar ? <img src={project.clientId.avatar} alt="" /> : project.clientId?.name?.charAt(0)}
                  </div>
                  <span className="text-xs text-text-light font-medium truncate">{project.clientId?.name || 'Unknown Client'}</span>
                </div>
              </div>
            </div>
          ))}
          {filteredProjects.length === 0 && (
            <div className="col-span-full py-12 text-center text-text-muted glass-card border border-border rounded-xl">
              No projects found.
            </div>
          )}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Project">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Project Title</label>
            <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Assign Client</label>
            <select required value={formData.clientId} onChange={(e) => setFormData({...formData, clientId: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none">
              <option value="">Select a client...</option>
              {clients.map(c => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="3" className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"></textarea>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Status</label>
              <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none">
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Budget ($)</label>
              <input type="number" value={formData.budget} onChange={(e) => setFormData({...formData, budget: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-1">Deadline</label>
            <input type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none [color-scheme:dark]" />
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-text-muted hover:text-white transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors">Create Project</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Projects;

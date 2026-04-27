// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Clients.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';
import toast from 'react-hot-toast';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', company: '', phone: '', address: '', notes: '' });
  const [editingId, setEditingId] = useState(null);

  const fetchClients = async () => {
    try {
      const res = await api.get('/admin/clients');
      if (res.data.success) {
        setClients(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleOpenModal = (client = null) => {
    if (client) {
      setFormData({
        name: client.name,
        email: client.email,
        company: client.profile?.company || '',
        phone: client.profile?.phone || '',
        address: client.profile?.address || '',
        notes: client.profile?.notes || '',
        isActive: client.isActive
      });
      setEditingId(client._id);
    } else {
      setFormData({ name: '', email: '', company: '', phone: '', address: '', notes: '' });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/clients/${editingId}`, formData);
        toast.success('Client updated successfully');
      } else {
        await api.post('/admin/clients', formData);
        toast.success('Client created successfully');
      }
      setIsModalOpen(false);
      fetchClients();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this client? This will remove all their data but keep projects intact unless manually deleted.')) {
      try {
        await api.delete(`/admin/clients/${id}`);
        toast.success('Client deleted successfully');
        fetchClients();
      } catch (error) {
        toast.error('Failed to delete client');
      }
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.profile?.company && c.profile.company.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const columns = [
    {
      header: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
            {row.avatar ? <img src={row.avatar} className="w-full h-full rounded-full object-cover" alt="" /> : row.name.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-white">{row.name}</p>
            <p className="text-xs text-text-muted">{row.email}</p>
          </div>
        </div>
      )
    },
    { header: 'Company', render: (row) => row.profile?.company || '-' },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${row.isActive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    { header: 'Projects', render: (row) => row.profile?.assignedProjects?.length || 0 },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleOpenModal(row)} className="p-1.5 text-text-muted hover:text-primary transition-colors"><Edit2 size={16} /></button>
          <button onClick={() => handleDelete(row._id)} className="p-1.5 text-text-muted hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Clients</h1>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={18} />
          <span>Add Client</span>
        </button>
      </div>

      <div className="glass-card rounded-xl border border-border p-4">
        <div className="flex items-center gap-2 bg-dark-bg/50 border border-border rounded-lg px-3 py-2 w-full max-w-md mb-4 focus-within:border-primary transition-colors">
          <Search size={18} className="text-text-muted" />
          <input 
            type="text" 
            placeholder="Search clients..." 
            className="bg-transparent border-none focus:outline-none text-white w-full text-sm placeholder-text-muted"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <Table columns={columns} data={filteredClients} />
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Edit Client" : "Add New Client"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Full Name</label>
              <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Email (Login ID)</label>
              <input type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} disabled={!!editingId} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none disabled:opacity-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Company</label>
              <input type="text" value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Phone</label>
              <input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-muted mb-1">Address</label>
              <input type="text" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-text-muted mb-1">Notes</label>
              <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} rows="3" className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none"></textarea>
            </div>
            {editingId && (
              <div className="sm:col-span-2 flex items-center gap-2">
                <input type="checkbox" id="isActive" checked={formData.isActive} onChange={(e) => setFormData({...formData, isActive: e.target.checked})} className="rounded text-primary focus:ring-primary bg-dark-bg border-border" />
                <label htmlFor="isActive" className="text-sm text-text-light">Client Account Active</label>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-text-muted hover:text-white transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors">Save Client</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Clients;

// c:\Users\hp\Desktop\S2creation\frontend\src\pages\admin\Billing.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
import api from '../../services/api';
import Table from '../../components/shared/Table';
import Modal from '../../components/shared/Modal';
import toast from 'react-hot-toast';
import { formatDate, formatCurrency } from '../../utils/formatters';

const Billing = () => {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    invoiceNumber: `INV-${Math.floor(Math.random() * 10000)}`,
    clientId: '',
    projectId: '',
    dueDate: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, amount: 0 }],
    subtotal: 0,
    tax: 0,
    total: 0,
    status: 'draft'
  });

  const fetchData = async () => {
    try {
      const [invRes, cliRes, projRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/admin/clients'),
        api.get('/projects')
      ]);
      if (invRes.data.success) setInvoices(invRes.data.data);
      if (cliRes.data.success) setClients(cliRes.data.data);
      if (projRes.data.success) setProjects(projRes.data.data);
    } catch (error) {
      toast.error('Failed to load billing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const calculateTotals = (items, taxRate = 0) => {
    const newItems = items.map(item => ({ ...item, amount: item.quantity * item.unitPrice }));
    const subtotal = newItems.reduce((acc, item) => acc + item.amount, 0);
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;
    
    setFormData(prev => ({ ...prev, items: newItems, subtotal, tax, total }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = parseFloat(value) || value;
    calculateTotals(newItems, formData.tax > 0 ? (formData.tax / formData.subtotal * 100) : 0);
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, unitPrice: 0, amount: 0 }]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/invoices', formData);
      toast.success('Invoice created successfully');
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create invoice');
    }
  };

  const markAsPaid = async (id) => {
    if (!window.confirm('Mark this invoice as paid?')) return;
    try {
      await api.put(`/invoices/${id}`, { status: 'paid', paidAt: new Date() });
      toast.success('Invoice marked as paid');
      fetchData();
    } catch (error) {
      toast.error('Failed to update invoice');
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'paid': return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'sent': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'overdue': return 'bg-red-500/20 text-red-500 border-red-500/30';
      default: return 'bg-border text-text-muted border-border'; // draft
    }
  };

  const columns = [
    { header: 'Invoice #', render: (row) => <span className="font-medium text-white">{row.invoiceNumber}</span> },
    { header: 'Client', render: (row) => row.clientId?.name || 'Unknown' },
    { header: 'Project', render: (row) => row.projectId?.title || '-' },
    { header: 'Amount', render: (row) => formatCurrency(row.total) },
    { header: 'Due Date', render: (row) => formatDate(row.dueDate) },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(row.status)} uppercase`}>
          {row.status}
        </span>
      )
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-3">
          <button className="text-primary hover:underline text-sm font-medium flex items-center gap-1">
            <Download size={14} /> PDF
          </button>
          {row.status !== 'paid' && (
            <button onClick={() => markAsPaid(row._id)} className="text-green-500 hover:underline text-sm font-medium">
              Mark Paid
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-white">Billing & Invoices</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={18} />
          <span>Create Invoice</span>
        </button>
      </div>

      <div className="glass-card rounded-xl border border-border p-4">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <Table columns={columns} data={invoices} emptyMessage="No invoices found." />
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Invoice">
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Invoice Number</label>
              <input type="text" required value={formData.invoiceNumber} onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Due Date</label>
              <input type="date" required value={formData.dueDate} onChange={(e) => setFormData({...formData, dueDate: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none [color-scheme:dark]" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Client</label>
              <select required value={formData.clientId} onChange={(e) => setFormData({...formData, clientId: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none">
                <option value="">Select a client...</option>
                {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1">Project (Optional)</label>
              <select value={formData.projectId} onChange={(e) => setFormData({...formData, projectId: e.target.value})} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary focus:outline-none">
                <option value="">Select a project...</option>
                {projects.filter(p => p.clientId?._id === formData.clientId).map(p => <option key={p._id} value={p._id}>{p.title}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-sm font-semibold text-white border-b border-border pb-2 mb-4">Line Items</h4>
            {formData.items.map((item, index) => (
              <div key={index} className="flex gap-2 mb-3 items-end">
                <div className="flex-1">
                  <input type="text" placeholder="Description" required value={item.description} onChange={(e) => handleItemChange(index, 'description', e.target.value)} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary text-sm" />
                </div>
                <div className="w-20">
                  <input type="number" placeholder="Qty" required min="1" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary text-sm" />
                </div>
                <div className="w-24">
                  <input type="number" placeholder="Price" required min="0" step="0.01" value={item.unitPrice} onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)} className="w-full bg-dark-bg border border-border rounded-lg px-3 py-2 text-white focus:border-primary text-sm" />
                </div>
                <div className="w-24 py-2 text-right text-white text-sm font-medium">
                  {formatCurrency(item.amount)}
                </div>
              </div>
            ))}
            <button type="button" onClick={addItem} className="text-xs text-primary hover:text-primary-hover font-medium flex items-center gap-1 mt-2">
              <Plus size={14} /> Add Item
            </button>
          </div>

          <div className="border-t border-border pt-4 mt-6 flex justify-end">
            <div className="w-48 space-y-2 text-sm">
              <div className="flex justify-between text-text-muted"><span>Subtotal:</span> <span>{formatCurrency(formData.subtotal)}</span></div>
              <div className="flex justify-between text-text-muted"><span>Tax (0%):</span> <span>{formatCurrency(formData.tax)}</span></div>
              <div className="flex justify-between font-bold text-white text-base pt-2 border-t border-border"><span>Total:</span> <span className="text-primary">{formatCurrency(formData.total)}</span></div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-text-muted hover:text-white transition-colors">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors">Save & Send Invoice</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Billing;

// c:\Users\hp\Desktop\S2creation\frontend\src\pages\client\Invoices.jsx
import React, { useState, useEffect } from 'react';
import { Download, CreditCard } from 'lucide-react';
import api from '../../services/api';
import Table from '../../components/shared/Table';
import toast from 'react-hot-toast';
import { formatDate, formatCurrency } from '../../utils/formatters';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices');
      if (res.data.success) {
        setInvoices(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handlePayment = async (invoice) => {
    // Simulated payment gateway flow
    if (window.confirm(`Proceed to pay ${formatCurrency(invoice.total)} for ${invoice.invoiceNumber}?`)) {
      try {
        await api.post('/invoices/payments', {
          invoiceId: invoice._id,
          amount: invoice.total,
          method: 'credit_card',
          status: 'completed',
          paidAt: new Date()
        });
        toast.success('Payment successful!');
        fetchInvoices();
      } catch (error) {
        toast.error('Payment failed. Please try again.');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'paid': return 'bg-green-500/20 text-green-500 border-green-500/30';
      case 'sent': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'overdue': return 'bg-red-500/20 text-red-500 border-red-500/30';
      default: return 'bg-border text-text-muted border-border';
    }
  };

  const columns = [
    { header: 'Invoice #', render: (row) => <span className="font-medium text-white">{row.invoiceNumber}</span> },
    { header: 'Project', render: (row) => row.projectId?.title || '-' },
    { header: 'Amount', render: (row) => formatCurrency(row.total) },
    { header: 'Due Date', render: (row) => formatDate(row.dueDate) },
    { 
      header: 'Status', 
      render: (row) => (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${getStatusColor(row.status)} uppercase`}>
          {row.status === 'sent' ? 'pending' : row.status}
        </span>
      )
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-3">
          <button className="text-text-muted hover:text-white transition-colors">
            <Download size={18} />
          </button>
          {row.status !== 'paid' && (
            <button 
              onClick={() => handlePayment(row)}
              className="flex items-center gap-1 bg-primary text-white px-3 py-1.5 rounded text-sm hover:bg-primary-hover transition-colors"
            >
              <CreditCard size={14} /> Pay Now
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white mb-6">Invoices & Payments</h1>

      <div className="glass-card rounded-xl border border-border p-4">
        {loading ? (
          <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <Table columns={columns} data={invoices} emptyMessage="No invoices found." />
        )}
      </div>
    </div>
  );
};

export default Invoices;

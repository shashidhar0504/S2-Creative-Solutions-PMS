// c:\Users\hp\Desktop\S2creation\frontend\src\utils\formatters.js
import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return format(new Date(dateString), 'MMM dd, yyyy');
};

export const formatTime = (dateString) => {
  if (!dateString) return 'N/A';
  return format(new Date(dateString), 'h:mm a');
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return 'N/A';
  return formatDistanceToNow(new Date(dateString), { addSuffix: true });
};

export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null) return 'N/A';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

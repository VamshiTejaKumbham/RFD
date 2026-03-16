import { RISK_COLORS } from '../constants';

export const getRiskColor = (level) =>
  RISK_COLORS[level] || '#94a3b8';

export const getRiskLabel = (level) => {
  const labels = {
    low: 'Low Risk',
    moderate: 'Moderate Risk',
    high: 'High Risk',
    critical: 'Critical Risk',
  };
  return labels[level] || 'Unknown';
};

export const getRiskBadgeClass = (level) => {
  const classes = {
    low: 'bg-green-100 text-green-800',
    moderate: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
    critical: 'bg-red-900 text-white',
  };
  return classes[level] || 'bg-gray-100 text-gray-800';
};

export const formatTimestamp = (iso) =>
  new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
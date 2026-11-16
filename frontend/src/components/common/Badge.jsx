import React from 'react';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-red-100 text-red-700',
  admin: 'bg-purple-100 text-purple-700',
  doctor: 'bg-teal-100 text-teal-700',
  patient: 'bg-primary-100 text-primary-700',
  report: 'bg-blue-100 text-blue-700',
  prescription: 'bg-green-100 text-green-700',
  scan: 'bg-purple-100 text-purple-700',
  other: 'bg-gray-100 text-gray-700',
};

const Badge = ({ status, label }) => {
  const displayText = label || (status ? status.charAt(0).toUpperCase() + status.slice(1) : '');
  const colorClass = statusColors[status?.toLowerCase()] || 'bg-gray-100 text-gray-700';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {displayText}
    </span>
  );
};

export default Badge;

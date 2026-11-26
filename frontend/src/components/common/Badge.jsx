import React from 'react';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/60 dark:text-yellow-300',
  approved: 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  completed: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  cancelled: 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-400',
  active: 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  inactive: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
  doctor: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300',
  patient: 'bg-primary-100 text-primary-700 dark:bg-primary-950/60 dark:text-primary-300',
  report: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  prescription: 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  scan: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
  other: 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300',
};

const Badge = ({ status, label }) => {
  const displayText = label || (status ? status.charAt(0).toUpperCase() + status.slice(1) : '');
  const colorClass = statusColors[status?.toLowerCase()] || 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {displayText}
    </span>
  );
};

export default Badge;

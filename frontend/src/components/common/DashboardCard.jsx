import React from 'react';

const DashboardCard = ({ title, value, icon, color = 'blue', subtitle }) => {
  const colorMap = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300',
    green: 'bg-green-100 text-green-600 dark:bg-green-950/60 dark:text-green-300',
    yellow: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-950/60 dark:text-yellow-300',
    red: 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-300',
    teal: 'bg-teal-100 text-teal-600 dark:bg-teal-950/60 dark:text-teal-300',
    indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300',
    primary: 'bg-primary-100 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300',
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-800 dark:text-slate-100">{value ?? '--'}</p>
          {subtitle && <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full text-2xl ${colorMap[color] || colorMap.blue}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;

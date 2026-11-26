import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const Unauthorized = () => {
  const { user } = useAuth();

  const getHomePath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'doctor') return '/doctor/dashboard';
    return '/patient/dashboard';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-800/60 flex items-center justify-center p-4">
      <div className="text-center max-w-md bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
        <div className="text-6xl mb-4">⛔</div>
        <h1 className="text-3xl font-extrabold text-red-600 mb-2">Access Denied</h1>
        <h2 className="text-lg font-bold text-gray-700 dark:text-slate-200 mb-2">403 - Unauthorized Request</h2>
        <p className="text-gray-500 dark:text-slate-400 text-sm mb-6">
          You do not have administrative or operational permissions to access this medical
          dashboard area.
        </p>
        <Link to={getHomePath()} className="btn-primary inline-flex items-center space-x-2">
          <span>Go to Authorized Dashboard</span>
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;

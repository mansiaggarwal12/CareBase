import React from 'react';
import ThemeToggle from '../common/ThemeToggle';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center p-4 relative transition-colors duration-200">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center space-x-2 mb-2">
            <span className="text-4xl">🏥</span>
            <span className="text-3xl font-bold text-primary-700 dark:text-primary-500">CareBase</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-slate-400">Healthcare Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-800 p-8">
          {children}
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-slate-500 mt-6">
          © {new Date().getFullYear()} CareBase. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;

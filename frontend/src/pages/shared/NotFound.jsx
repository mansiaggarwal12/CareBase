import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-800/60 flex items-center justify-center p-4">
      <div className="text-center max-w-md bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-4xl font-extrabold text-gray-800 dark:text-slate-100 mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-700 dark:text-slate-200 mb-2">Page Not Found</h2>
        <p className="text-gray-500 dark:text-slate-400 text-sm mb-6">
          The page you are looking for doesn't exist, has been removed, or is temporarily
          unavailable.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center space-x-2">
          <span>← Back to Safety</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;

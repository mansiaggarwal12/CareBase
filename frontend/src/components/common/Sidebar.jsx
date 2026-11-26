import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin/users', label: 'Users', icon: '👥' },
  { to: '/admin/doctors', label: 'Doctors', icon: '👨‍⚕️' },
  { to: '/admin/patients', label: 'Patients', icon: '🏥' },
  { to: '/admin/appointments', label: 'Appointments', icon: '📅' },
  { to: '/admin/documents', label: 'Documents', icon: '📄' },
];

const doctorLinks = [
  { to: '/doctor/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/doctor/appointments', label: 'Appointments', icon: '📅' },
  { to: '/doctor/patients', label: 'Patients', icon: '🏥' },
  { to: '/doctor/prescriptions', label: 'Prescriptions', icon: '💊' },
  { to: '/doctor/profile', label: 'Profile', icon: '👤' },
];

const patientLinks = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/patient/doctors', label: 'Browse Doctors', icon: '👨‍⚕️' },
  { to: '/patient/appointments', label: 'My Appointments', icon: '📅' },
  { to: '/patient/prescriptions', label: 'Prescriptions', icon: '💊' },
  { to: '/patient/documents', label: 'Documents', icon: '📄' },
  { to: '/patient/profile', label: 'Profile', icon: '👤' },
];

const linksMap = {
  admin: adminLinks,
  doctor: doctorLinks,
  patient: patientLinks,
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = linksMap[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gray-50 dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col z-30 transform transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-200 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🏥</span>
            <span className="text-xl font-bold text-primary-700 dark:text-primary-500">CareBase</span>
          </div>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-gray-200 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <Avatar name={user?.name} size="md" />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-100 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-lg mb-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`
              }
            >
              <span className="text-base">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-gray-200 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

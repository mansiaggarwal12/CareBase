import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../api/dashboard';
import { appointmentsAPI } from '../../api/appointments';
import { usersAPI } from '../../api/users';
import DashboardCard from '../../components/common/DashboardCard';
import DataTable from '../../components/common/DataTable';
import ErrorMessage from '../../components/common/ErrorMessage';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, apptRes, usersRes] = await Promise.all([
          dashboardAPI.getStats(),
          appointmentsAPI.getAll({ limit: 5, sort: 'createdAt', order: 'desc' }),
          usersAPI.getAll({ limit: 5, sort: 'createdAt', order: 'desc' }),
        ]);
        setStats(statsRes.data.data || statsRes.data);
        setRecentAppointments(apptRes.data.data || apptRes.data || []);
        setRecentUsers(usersRes.data.data || usersRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  const appointmentColumns = [
    { key: 'patientId', label: 'Patient', render: (_, row) => row.patientId?.userId?.name || row.patientName || '--' },
    { key: 'doctorId', label: 'Doctor', render: (_, row) => row.doctorId?.userId?.name || row.doctorName || '--' },
    { key: 'appointmentDate', label: 'Date', render: (v) => v ? new Date(v).toLocaleDateString() : '--' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
  ];

  const userColumns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (v) => <Badge status={v} /> },
    { key: 'isActive', label: 'Status', render: (v) => <Badge status={v ? 'active' : 'inactive'} /> },
  ];

  return (
    <div>
      <ErrorMessage message={error} />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <DashboardCard title="Total Patients" value={stats?.totalPatients ?? '--'} icon="🏥" color="blue" />
        <DashboardCard title="Total Doctors" value={stats?.totalDoctors ?? '--'} icon="👨‍⚕️" color="teal" />
        <DashboardCard title="Total Appointments" value={stats?.totalAppointments ?? '--'} icon="📅" color="purple" />
        <DashboardCard title="Pending Appointments" value={stats?.pendingAppointments ?? '--'} icon="⏳" color="yellow" />
        <DashboardCard title="Completed Appointments" value={stats?.completedAppointments ?? '--'} icon="✅" color="green" />
        <DashboardCard title="Today's Appointments" value={stats?.todayAppointments ?? '--'} icon="📆" color="indigo" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
          <h2 className="text-base font-semibold text-gray-800 dark:text-slate-100 mb-4">Recent Appointments</h2>
          <DataTable
            columns={appointmentColumns}
            data={recentAppointments}
            loading={false}
            emptyMessage="No appointments yet"
          />
        </div>

        {/* Recent Users */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
          <h2 className="text-base font-semibold text-gray-800 dark:text-slate-100 mb-4">Recent Users</h2>
          <DataTable
            columns={userColumns}
            data={recentUsers}
            loading={false}
            emptyMessage="No users yet"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../api/dashboard';
import { appointmentsAPI } from '../../api/appointments';
import DashboardCard from '../../components/common/DashboardCard';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, apptRes] = await Promise.all([
          dashboardAPI.getDoctorStats(),
          appointmentsAPI.getAll({ status: 'approved', limit: 5, sort: 'appointmentDate' }),
        ]);
        setStats(statsRes.data.data || statsRes.data);
        setUpcoming(apptRes.data.data || apptRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <ErrorMessage message={error} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <DashboardCard title="Total Appointments" value={stats?.totalAppointments ?? '--'} icon="📅" color="blue" />
        <DashboardCard title="Pending" value={stats?.pendingAppointments ?? '--'} icon="⏳" color="yellow" />
        <DashboardCard title="Approved" value={stats?.approvedAppointments ?? '--'} icon="✅" color="green" />
        <DashboardCard title="Completed" value={stats?.completedAppointments ?? '--'} icon="🏁" color="teal" />
        <DashboardCard title="Today's Appointments" value={stats?.todayAppointments ?? '--'} icon="📆" color="indigo" />
        <DashboardCard title="Total Patients" value={stats?.totalPatients ?? '--'} icon="🏥" color="purple" />
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <h2 className="text-base font-semibold text-gray-800 dark:text-slate-100 mb-4">Upcoming Appointments</h2>
        {upcoming.length === 0 ? (
          <EmptyState message="No upcoming appointments" />
        ) : (
          <div className="space-y-3">
            {upcoming.map((appt) => (
              <div key={appt._id} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-slate-800/60 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                <div>
                  <p className="text-sm font-semibold text-gray-800 dark:text-slate-100">{appt.patientId?.userId?.name || 'Patient'}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{appt.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-700 dark:text-slate-200">{appt.appointmentDate ? new Date(appt.appointmentDate).toLocaleDateString() : '--'}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{appt.appointmentTime}</p>
                  <Badge status={appt.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDashboard;

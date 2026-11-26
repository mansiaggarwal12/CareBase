import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../../api/dashboard';
import { appointmentsAPI } from '../../api/appointments';
import { prescriptionsAPI } from '../../api/prescriptions';
import DashboardCard from '../../components/common/DashboardCard';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const PatientDashboard = () => {
  const [stats, setStats] = useState(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        const [statsRes, apptsRes, rxRes] = await Promise.all([
          dashboardAPI.getPatientStats(),
          appointmentsAPI.getMyAppointments({ limit: 5 }),
          prescriptionsAPI.getMyPrescriptions({ limit: 5 }),
        ]);

        setStats(statsRes.data.data || statsRes.data);
        setUpcomingAppointments(apptsRes.data.data || apptsRes.data || []);
        setRecentPrescriptions(rxRes.data.data || rxRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load patient dashboard information');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">Welcome to CareBase</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">Track and manage your healthcare journey in one place.</p>
        </div>
        <Link to="/patient/doctors" className="btn-primary flex items-center space-x-2 text-sm shadow">
          <span>📅</span>
          <span>Book New Appointment</span>
        </Link>
      </div>

      <ErrorMessage message={error} />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <DashboardCard
          title="Total Appointments"
          value={stats?.totalAppointments ?? 0}
          icon="🏥"
          color="blue"
          subtitle="All consultations"
        />
        <DashboardCard
          title="Upcoming Visits"
          value={stats?.upcomingAppointments ?? 0}
          icon="⏳"
          color="teal"
          subtitle="Scheduled visits"
        />
        <DashboardCard
          title="Completed Visits"
          value={stats?.completedAppointments ?? 0}
          icon="✅"
          color="green"
          subtitle="Finished treatments"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-slate-100 text-base flex items-center space-x-2">
                <span>🗓️</span>
                <span>Upcoming Appointments</span>
              </h3>
              <Link to="/patient/appointments" className="text-xs text-primary-600 hover:underline">
                View all
              </Link>
            </div>

            {upcomingAppointments.length === 0 ? (
              <EmptyState message="No scheduled appointments found." />
            ) : (
              <div className="space-y-3">
                {upcomingAppointments.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-3.5 rounded-lg border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/60 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                  >
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">
                        Dr. {appt.doctorId?.userId?.name || appt.doctorName || 'Doctor'}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        {appt.doctorId?.specialization || 'General Consultation'} • {appt.reason}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-gray-700 dark:text-slate-200">
                        {appt.appointmentDate
                          ? new Date(appt.appointmentDate).toLocaleDateString()
                          : '--'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mb-1">{appt.appointmentTime}</p>
                      <Badge status={appt.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Prescriptions */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-slate-100 text-base flex items-center space-x-2">
                <span>💊</span>
                <span>Recent Prescriptions</span>
              </h3>
              <Link to="/patient/prescriptions" className="text-xs text-primary-600 hover:underline">
                View all
              </Link>
            </div>

            {recentPrescriptions.length === 0 ? (
              <EmptyState message="No prescription records yet." />
            ) : (
              <div className="space-y-3">
                {recentPrescriptions.map((rx) => (
                  <div
                    key={rx._id}
                    className="p-3.5 rounded-lg border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/60 flex items-center justify-between hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                  >
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">{rx.diagnosis}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        Prescribed by Dr. {rx.doctorId?.userId?.name || 'Doctor'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-600 dark:text-slate-300">
                        {rx.createdAt ? new Date(rx.createdAt).toLocaleDateString() : '--'}
                      </p>
                      <span className="text-xs bg-primary-100 text-primary-700 font-medium px-2 py-0.5 rounded-full inline-block mt-1">
                        {rx.medicines?.length || 0} meds
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;

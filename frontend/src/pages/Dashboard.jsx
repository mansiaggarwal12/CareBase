import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import api from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard');
        setStats(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = stats
    ? [
        {
          icon: '🏥',
          label: 'Total Patients',
          value: stats.totalPatients,
          bg: '#e0f2fe',
          color: '#0284c7',
        },
        {
          icon: '🛏️',
          label: 'Admitted Patients',
          value: stats.admittedPatients,
          bg: '#fef9c3',
          color: '#a16207',
        },
        {
          icon: '👨‍⚕️',
          label: 'Total Doctors',
          value: stats.totalDoctors,
          bg: '#d1fae5',
          color: '#065f46',
        },
        {
          icon: '📅',
          label: 'Total Appointments',
          value: stats.totalAppointments,
          bg: '#ede9fe',
          color: '#6d28d9',
        },
        {
          icon: '⏳',
          label: 'Pending Appointments',
          value: stats.pendingAppointments,
          bg: '#fee2e2',
          color: '#b91c1c',
        },
        {
          icon: '✅',
          label: 'Completed',
          value: stats.completedAppointments,
          bg: '#dcfce7',
          color: '#15803d',
        },
      ]
    : [];

  return (
    <>
      <Topbar title="Dashboard" />
      <div className="page-content">
        {/* Cache indicator */}
        {stats?.fromCache && (
          <div className="alert alert-info py-2 mb-3" style={{ fontSize: '0.82rem' }}>
            ⚡ Data served from Redis cache
          </div>
        )}

        <ErrorAlert message={error} />

        {loading ? (
          <Spinner message="Loading dashboard statistics..." />
        ) : (
          <>
            {/* Stat Cards grid */}
            <div className="row g-3 mb-4">
              {statCards.map((card, idx) => (
                <div key={idx} className="col-6 col-md-4 col-xl-2">
                  <div className="stat-card">
                    <div
                      className="stat-icon"
                      style={{ background: card.bg, color: card.color }}
                    >
                      {card.icon}
                    </div>
                    <div className="stat-value" style={{ color: card.color }}>
                      {card.value}
                    </div>
                    <div className="stat-label">{card.label}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Gender Distribution */}
            {stats?.genderDistribution?.length > 0 && (
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="table-card">
                    <div className="table-header">
                      <h5>Patient Gender Distribution</h5>
                    </div>
                    <div className="table-responsive">
                      <table className="table mb-0">
                        <thead>
                          <tr>
                            <th>Gender</th>
                            <th>Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.genderDistribution.map((item) => (
                            <tr key={item._id}>
                              <td>{item._id}</td>
                              <td>
                                <span className="badge bg-primary">{item.count}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="col-md-6">
                  <div className="table-card h-100">
                    <div className="table-header">
                      <h5>Appointment Summary</h5>
                    </div>
                    <div className="p-3">
                      <div className="mb-2 d-flex justify-content-between">
                        <span>Pending</span>
                        <span className="badge bg-warning text-dark">
                          {stats.pendingAppointments}
                        </span>
                      </div>
                      <div className="mb-2 d-flex justify-content-between">
                        <span>Confirmed</span>
                        <span className="badge bg-primary">
                          {stats.confirmedAppointments}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span>Completed</span>
                        <span className="badge bg-success">
                          {stats.completedAppointments}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default Dashboard;

import { useEffect, useState } from 'react';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function PatientDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // All three endpoints are patient-scoped on the backend
        const [patientRes, apptRes, recordRes] = await Promise.all([
          api.get('/patients'),
          api.get('/appointments?limit=5'),
          api.get('/records'),
        ]);

        // GET /api/patients returns { patients: [...] } — patient sees only their own record
        setProfile(patientRes.data.patients[0] || null);
        setAppointments(apptRes.data.appointments || []);
        setRecords(recordRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusBadge = (status) => {
    const map = {
      scheduled: 'bg-primary',
      confirmed: 'bg-success',
      completed: 'bg-secondary',
      cancelled: 'bg-danger',
    };
    return <span className={`badge ${map[status] || 'bg-secondary'}`}>{status}</span>;
  };

  return (
    <>
      <Topbar title="My Dashboard" />
      <div className="page-content">
        <ErrorAlert message={error} />

        {loading ? (
          <Spinner message="Loading your health data..." />
        ) : (
          <>
            {/* Welcome banner */}
            <div className="alert alert-info mb-4">
              <strong>Welcome, {user?.name}!</strong> Here is your personal health summary.
            </div>

            {/* Profile card */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-5">
                <div className="table-card h-100">
                  <div className="table-header">
                    <h5>👤 My Profile</h5>
                  </div>
                  <div className="p-3">
                    {profile ? (
                      <table className="table table-sm mb-0">
                        <tbody>
                          <tr>
                            <th style={{ width: '40%' }}>Name</th>
                            <td>{profile.name}</td>
                          </tr>
                          <tr>
                            <th>Age</th>
                            <td>{profile.age}</td>
                          </tr>
                          <tr>
                            <th>Gender</th>
                            <td>{profile.gender}</td>
                          </tr>
                          <tr>
                            <th>Contact</th>
                            <td>{profile.contact}</td>
                          </tr>
                          <tr>
                            <th>Blood Group</th>
                            <td>{profile.bloodGroup || '—'}</td>
                          </tr>
                          <tr>
                            <th>Admitted</th>
                            <td>
                              {profile.isAdmitted ? (
                                <span className="badge bg-warning text-dark">Yes</span>
                              ) : (
                                <span className="badge bg-success">No</span>
                              )}
                            </td>
                          </tr>
                          {profile.assignedDoctor && (
                            <tr>
                              <th>Doctor</th>
                              <td>
                                Dr. {profile.assignedDoctor.name}
                                {profile.assignedDoctor.specialization
                                  ? ` (${profile.assignedDoctor.specialization})`
                                  : ''}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    ) : (
                      <div className="text-muted">
                        <p className="mb-1">
                          ⚠️ Your patient profile has not been linked yet.
                        </p>
                        <p style={{ fontSize: '0.85rem' }}>
                          Please contact a doctor or administrator to link your
                          account to your medical record.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick stats */}
              <div className="col-12 col-md-7">
                <div className="row g-3">
                  <div className="col-6">
                    <div className="stat-card">
                      <div
                        className="stat-icon"
                        style={{ background: '#ede9fe', color: '#6d28d9' }}
                      >
                        📅
                      </div>
                      <div className="stat-value" style={{ color: '#6d28d9' }}>
                        {appointments.length}
                      </div>
                      <div className="stat-label">My Appointments</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="stat-card">
                      <div
                        className="stat-icon"
                        style={{ background: '#d1fae5', color: '#065f46' }}
                      >
                        📋
                      </div>
                      <div className="stat-value" style={{ color: '#065f46' }}>
                        {records.length}
                      </div>
                      <div className="stat-label">Medical Records</div>
                    </div>
                  </div>
                  {profile?.medicalHistory?.length > 0 && (
                    <div className="col-12">
                      <div className="table-card">
                        <div className="table-header">
                          <h6 className="mb-0">Medical History</h6>
                        </div>
                        <div className="p-3">
                          {profile.medicalHistory.map((item, idx) => (
                            <span key={idx} className="badge bg-light text-dark me-1 mb-1">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Upcoming appointments */}
            <div className="row g-3 mb-4">
              <div className="col-12">
                <div className="table-card">
                  <div className="table-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">📅 My Appointments</h5>
                    <a href="/appointments" className="btn btn-sm btn-outline-primary">
                      View All
                    </a>
                  </div>
                  {appointments.length === 0 ? (
                    <div className="p-3 text-muted">No appointments found.</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table mb-0">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Doctor</th>
                            <th>Reason</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map((appt) => (
                            <tr key={appt._id}>
                              <td>{new Date(appt.date).toLocaleDateString()}</td>
                              <td>{appt.doctor?.name || '—'}</td>
                              <td>{appt.reason || '—'}</td>
                              <td>{statusBadge(appt.status)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent medical records */}
            <div className="row g-3">
              <div className="col-12">
                <div className="table-card">
                  <div className="table-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">📋 Recent Medical Records</h5>
                    <a href="/records" className="btn btn-sm btn-outline-primary">
                      View All
                    </a>
                  </div>
                  {records.length === 0 ? (
                    <div className="p-3 text-muted">No medical records found.</div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table mb-0">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Doctor</th>
                            <th>Diagnosis</th>
                            <th>Prescription</th>
                          </tr>
                        </thead>
                        <tbody>
                          {records.slice(0, 5).map((rec) => (
                            <tr key={rec._id}>
                              <td>{new Date(rec.createdAt).toLocaleDateString()}</td>
                              <td>{rec.doctor?.name || '—'}</td>
                              <td>{rec.diagnosis}</td>
                              <td>{rec.prescription || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default PatientDashboard;


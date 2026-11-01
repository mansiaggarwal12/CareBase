import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import api from '../services/api';

function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [pRes, rRes, aRes] = await Promise.all([
          api.get(`/patients/${id}`),
          api.get('/records', { params: { patientId: id } }),
          api.get('/appointments'),
        ]);
        setPatient(pRes.data);
        setRecords(rRes.data);
        // Filter appointments for this patient
        const patientAppts = aRes.data.appointments.filter(
          (a) => a.patient?._id === id
        );
        setAppointments(patientAppts);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load patient');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  if (loading) return <Spinner message="Loading patient details..." />;

  return (
    <>
      <Topbar title="Patient Details" />
      <div className="page-content">
        <ErrorAlert message={error} />

        {patient && (
          <>
            <div className="row g-3 mb-3">
              {/* Patient Info Card */}
              <div className="col-lg-6">
                <div className="form-card h-100">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h4 className="mb-1">{patient.name}</h4>
                      <span className="text-secondary" style={{ fontSize: '0.85rem' }}>
                        ID: {patient._id}
                      </span>
                    </div>
                    <div className="d-flex gap-2">
                      {patient.isAdmitted ? (
                        <span className="badge bg-danger">Admitted</span>
                      ) : (
                        <span className="badge bg-success">Outpatient</span>
                      )}
                    </div>
                  </div>

                  <table className="table table-sm table-borderless">
                    <tbody>
                      <tr>
                        <td className="text-secondary fw-semibold" style={{ width: 120 }}>Age</td>
                        <td>{patient.age} years</td>
                      </tr>
                      <tr>
                        <td className="text-secondary fw-semibold">Gender</td>
                        <td>{patient.gender}</td>
                      </tr>
                      <tr>
                        <td className="text-secondary fw-semibold">Contact</td>
                        <td>{patient.contact}</td>
                      </tr>
                      <tr>
                        <td className="text-secondary fw-semibold">Blood Group</td>
                        <td>{patient.bloodGroup || 'Unknown'}</td>
                      </tr>
                      <tr>
                        <td className="text-secondary fw-semibold">Address</td>
                        <td>{patient.address || '—'}</td>
                      </tr>
                      <tr>
                        <td className="text-secondary fw-semibold">Doctor</td>
                        <td>
                          {patient.assignedDoctor
                            ? `${patient.assignedDoctor.name} (${patient.assignedDoctor.specialization})`
                            : 'Unassigned'}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {patient.medicalHistory?.length > 0 && (
                    <div className="mt-2">
                      <div className="fw-semibold text-secondary mb-1" style={{ fontSize: '0.85rem' }}>
                        Medical History
                      </div>
                      <div className="d-flex flex-wrap gap-1">
                        {patient.medicalHistory.map((item, idx) => (
                          <span key={idx} className="badge bg-light text-dark border">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-3 d-flex gap-2">
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => navigate(`/patients/${id}/edit`)}
                    >
                      Edit
                    </button>
                    <Link to="/patients" className="btn btn-sm btn-outline-secondary">
                      Back
                    </Link>
                  </div>
                </div>
              </div>

              {/* Appointments */}
              <div className="col-lg-6">
                <div className="table-card h-100">
                  <div className="table-header">
                    <h5>Appointments ({appointments.length})</h5>
                    <Link to="/appointments/new" className="btn btn-sm btn-outline-primary">
                      + Book
                    </Link>
                  </div>
                  {appointments.length === 0 ? (
                    <p className="text-center text-secondary py-3">No appointments</p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-sm mb-0">
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Doctor</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map((a) => (
                            <tr key={a._id}>
                              <td>{new Date(a.date).toLocaleDateString()}</td>
                              <td>{a.doctor?.name}</td>
                              <td>
                                <span
                                  className={`badge bg-${
                                    a.status === 'confirmed'
                                      ? 'primary'
                                      : a.status === 'completed'
                                      ? 'success'
                                      : a.status === 'cancelled'
                                      ? 'danger'
                                      : 'warning text-dark'
                                  }`}
                                >
                                  {a.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Medical Records */}
            <div className="table-card">
              <div className="table-header">
                <h5>Medical Records ({records.length})</h5>
                <Link to="/records/new" className="btn btn-sm btn-outline-primary">
                  + Add Record
                </Link>
              </div>
              {records.length === 0 ? (
                <p className="text-center text-secondary py-3">No medical records</p>
              ) : (
                <div className="table-responsive">
                  <table className="table mb-0">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Doctor</th>
                        <th>Diagnosis</th>
                        <th>Prescription</th>
                        <th>Report</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r) => (
                        <tr key={r._id}>
                          <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                          <td>{r.doctor?.name}</td>
                          <td>{r.diagnosis}</td>
                          <td>{r.prescription || '—'}</td>
                          <td>
                            {r.reportFile ? (
                              <a
                                href={`/api/records/download/${r.reportFile}`}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-sm btn-outline-secondary"
                              >
                                📄 Download
                              </a>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default PatientDetail;

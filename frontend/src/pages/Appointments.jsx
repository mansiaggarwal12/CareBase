import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Pagination from '../components/Pagination';
import api from '../services/api';

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const navigate = useNavigate();

  const EMPTY_FORM = {
    patient: '',
    doctor: '',
    date: '',
    reason: '',
    notes: '',
  };
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 8 };
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await api.get('/appointments', { params });
      setAppointments(res.data.appointments);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, page]);

  useEffect(() => {
    // Load patients and doctors for the booking form
    Promise.all([api.get('/patients'), api.get('/doctors')]).then(
      ([pRes, dRes]) => {
        setPatients(pRes.data.patients || []);
        setDoctors(dRes.data);
      }
    );
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/appointments/${id}`, { status });
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      fetchAppointments();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await api.post('/appointments', form);
      setShowForm(false);
      setForm(EMPTY_FORM);
      fetchAppointments();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Booking failed');
    } finally {
      setSaving(false);
    }
  };

  const statusBadge = (status) => {
    const map = {
      pending: 'warning text-dark',
      confirmed: 'primary',
      completed: 'success',
      cancelled: 'danger',
    };
    return <span className={`badge bg-${map[status] || 'secondary'}`}>{status}</span>;
  };

  return (
    <>
      <Topbar title="Appointments" />
      <div className="page-content">
        <ErrorAlert message={error} onDismiss={() => setError('')} />

        {/* Booking Form */}
        {showForm && (
          <div className="form-card mb-4">
            <h5 className="mb-3">Book Appointment</h5>
            <ErrorAlert message={formError} onDismiss={() => setFormError('')} />
            <form onSubmit={handleBook} id="appointment-form">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Patient *</label>
                  <select
                    className="form-select"
                    value={form.patient}
                    onChange={(e) => setForm({ ...form, patient: e.target.value })}
                    required
                  >
                    <option value="">Select patient...</option>
                    {patients.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.age} yrs)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Doctor *</label>
                  <select
                    className="form-select"
                    value={form.doctor}
                    onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                    required
                  >
                    <option value="">Select doctor...</option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        Dr. {d.name} — {d.specialization}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Date & Time *</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Reason</label>
                  <input
                    className="form-control"
                    placeholder="e.g. General Checkup"
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
                <div className="col-12 d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Booking...' : 'Book Appointment'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        <div className="table-card">
          <div className="table-header">
            <h5>Appointments ({total})</h5>
            <div className="d-flex gap-2">
              <select
                id="status-filter"
                className="form-select form-select-sm"
                style={{ width: 140 }}
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                className="btn btn-sm btn-primary"
                onClick={() => setShowForm(true)}
              >
                + Book
              </button>
            </div>
          </div>

          {loading ? (
            <Spinner />
          ) : appointments.length === 0 ? (
            <div className="text-center py-5 text-secondary">
              No appointments found.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a, idx) => (
                    <tr key={a._id}>
                      <td className="text-secondary">{(page - 1) * 8 + idx + 1}</td>
                      <td>{a.patient?.name}</td>
                      <td>Dr. {a.doctor?.name}</td>
                      <td>
                        {new Date(a.date).toLocaleDateString()}{' '}
                        <small className="text-secondary">
                          {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </small>
                      </td>
                      <td>{a.reason || '—'}</td>
                      <td>{statusBadge(a.status)}</td>
                      <td>
                        <div className="d-flex gap-1">
                          {a.status === 'pending' && (
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleStatusUpdate(a._id, 'confirmed')}
                            >
                              Confirm
                            </button>
                          )}
                          {a.status === 'confirmed' && (
                            <button
                              className="btn btn-sm btn-outline-success"
                              onClick={() => handleStatusUpdate(a._id, 'completed')}
                            >
                              Complete
                            </button>
                          )}
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(a._id)}
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pages > 1 && (
            <div className="p-3 d-flex justify-content-end">
              <Pagination page={page} pages={pages} onPageChange={setPage} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Appointments;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editDoc, setEditDoc] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const EMPTY_FORM = {
    name: '',
    specialization: '',
    contact: '',
    email: '',
    experience: 0,
    isAvailable: true,
  };
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/doctors');
      setDoctors(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleOpenForm = (doc = null) => {
    setEditDoc(doc);
    setForm(doc ? { ...doc } : EMPTY_FORM);
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editDoc) {
        await api.put(`/doctors/${editDoc._id}`, form);
      } else {
        await api.post('/doctors', form);
      }
      setShowForm(false);
      fetchDoctors();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete Dr. ${name}?`)) return;
    try {
      await api.delete(`/doctors/${id}`);
      fetchDoctors();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <>
      <Topbar title="Doctors" />
      <div className="page-content">
        <ErrorAlert message={error} onDismiss={() => setError('')} />

        {/* Add/Edit Form — conditional rendering */}
        {showForm && user?.role === 'admin' && (
          <div className="form-card mb-4">
            <h5 className="mb-3">{editDoc ? 'Edit Doctor' : 'Add New Doctor'}</h5>
            <ErrorAlert message={formError} onDismiss={() => setFormError('')} />
            <form onSubmit={handleSubmit} id="doctor-form">
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Name</label>
                  <input
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Specialization</label>
                  <input
                    className="form-control"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Contact (10 digits)</label>
                  <input
                    className="form-control"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    maxLength={10}
                    required
                  />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Experience (yrs)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: Number(e.target.value) })}
                    min={0}
                  />
                </div>
                <div className="col-12">
                  <div className="form-check">
                    <input
                      id="doc-available"
                      type="checkbox"
                      className="form-check-input"
                      checked={form.isAvailable}
                      onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                    />
                    <label htmlFor="doc-available" className="form-check-label">
                      Available
                    </label>
                  </div>
                </div>
                <div className="col-12 d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : editDoc ? 'Update' : 'Add Doctor'}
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
            <h5>All Doctors ({doctors.length})</h5>
            {/* Role-based UI: only admin can add */}
            {user?.role === 'admin' && (
              <button
                className="btn btn-sm btn-primary"
                onClick={() => handleOpenForm()}
              >
                + Add Doctor
              </button>
            )}
          </div>

          {loading ? (
            <Spinner />
          ) : doctors.length === 0 ? (
            <div className="text-center py-5 text-secondary">
              No doctors found.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Specialization</th>
                    <th>Contact</th>
                    <th>Email</th>
                    <th>Experience</th>
                    <th>Status</th>
                    {user?.role === 'admin' && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((d, idx) => (
                    <tr key={d._id}>
                      <td className="text-secondary">{idx + 1}</td>
                      <td className="fw-semibold">Dr. {d.name}</td>
                      <td>{d.specialization}</td>
                      <td>{d.contact}</td>
                      <td>{d.email}</td>
                      <td>{d.experience} yrs</td>
                      <td>
                        {d.isAvailable ? (
                          <span className="badge bg-success">Available</span>
                        ) : (
                          <span className="badge bg-secondary">Unavailable</span>
                        )}
                      </td>
                      {user?.role === 'admin' && (
                        <td>
                          <div className="d-flex gap-1">
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleOpenForm(d)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(d._id, d.name)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Doctors;

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import api from '../services/api';

const INITIAL_FORM = {
  name: '',
  age: '',
  gender: 'Male',
  contact: '',
  address: '',
  bloodGroup: '',
  medicalHistory: '',
  assignedDoctor: '',
  isAdmitted: false,
};

function PatientForm() {
  const { id } = useParams(); // If id exists, we are editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Load doctors for dropdown
  useEffect(() => {
    api.get('/doctors').then((res) => setDoctors(res.data)).catch(() => {});
  }, []);

  // Load patient data if editing
  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const res = await api.get(`/patients/${id}`);
        const p = res.data;
        setForm({
          name: p.name,
          age: p.age,
          gender: p.gender,
          contact: p.contact,
          address: p.address || '',
          bloodGroup: p.bloodGroup || '',
          medicalHistory: p.medicalHistory?.join(', ') || '',
          assignedDoctor: p.assignedDoctor?._id || '',
          isAdmitted: p.isAdmitted,
        });
      } catch {
        setError('Failed to load patient data');
      } finally {
        setFetchLoading(false);
      }
    };
    load();
  }, [id, isEdit]);

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.age || form.age < 0 || form.age > 150) errors.age = 'Valid age required';
    if (!/^\d{10}$/.test(form.contact)) errors.contact = 'Contact must be 10 digits';
    return errors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    setFieldErrors({ ...fieldErrors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        medicalHistory: form.medicalHistory
          ? form.medicalHistory.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        assignedDoctor: form.assignedDoctor || undefined,
      };

      if (isEdit) {
        await api.put(`/patients/${id}`, payload);
      } else {
        await api.post('/patients', payload);
      }
      navigate('/patients');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save patient');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <Spinner message="Loading patient..." />;

  return (
    <>
      <Topbar title={isEdit ? 'Edit Patient' : 'Add Patient'} />
      <div className="page-content">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="form-card">
              <h5 className="mb-4">{isEdit ? 'Update Patient Record' : 'New Patient Record'}</h5>

              <ErrorAlert message={error} onDismiss={() => setError('')} />

              <form onSubmit={handleSubmit} id="patient-form">
                <div className="row g-3">
                  {/* Name */}
                  <div className="col-md-6">
                    <label htmlFor="p-name" className="form-label">Full Name *</label>
                    <input
                      id="p-name"
                      name="name"
                      type="text"
                      className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                      value={form.name}
                      onChange={handleChange}
                    />
                    {fieldErrors.name && <div className="invalid-feedback">{fieldErrors.name}</div>}
                  </div>

                  {/* Age */}
                  <div className="col-md-3">
                    <label htmlFor="p-age" className="form-label">Age *</label>
                    <input
                      id="p-age"
                      name="age"
                      type="number"
                      className={`form-control ${fieldErrors.age ? 'is-invalid' : ''}`}
                      value={form.age}
                      onChange={handleChange}
                    />
                    {fieldErrors.age && <div className="invalid-feedback">{fieldErrors.age}</div>}
                  </div>

                  {/* Gender */}
                  <div className="col-md-3">
                    <label htmlFor="p-gender" className="form-label">Gender *</label>
                    <select
                      id="p-gender"
                      name="gender"
                      className="form-select"
                      value={form.gender}
                      onChange={handleChange}
                    >
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>

                  {/* Contact */}
                  <div className="col-md-6">
                    <label htmlFor="p-contact" className="form-label">Contact (10 digits) *</label>
                    <input
                      id="p-contact"
                      name="contact"
                      type="text"
                      className={`form-control ${fieldErrors.contact ? 'is-invalid' : ''}`}
                      value={form.contact}
                      onChange={handleChange}
                      maxLength={10}
                    />
                    {fieldErrors.contact && (
                      <div className="invalid-feedback">{fieldErrors.contact}</div>
                    )}
                  </div>

                  {/* Blood Group */}
                  <div className="col-md-3">
                    <label htmlFor="p-blood" className="form-label">Blood Group</label>
                    <select
                      id="p-blood"
                      name="bloodGroup"
                      className="form-select"
                      value={form.bloodGroup}
                      onChange={handleChange}
                    >
                      <option value="">Unknown</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                        <option key={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>

                  {/* Assigned Doctor */}
                  <div className="col-md-6">
                    <label htmlFor="p-doctor" className="form-label">Assigned Doctor</label>
                    <select
                      id="p-doctor"
                      name="assignedDoctor"
                      className="form-select"
                      value={form.assignedDoctor}
                      onChange={handleChange}
                    >
                      <option value="">Unassigned</option>
                      {doctors.map((d) => (
                        <option key={d._id} value={d._id}>
                          {d.name} — {d.specialization}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Address */}
                  <div className="col-12">
                    <label htmlFor="p-address" className="form-label">Address</label>
                    <input
                      id="p-address"
                      name="address"
                      type="text"
                      className="form-control"
                      value={form.address}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Medical History */}
                  <div className="col-12">
                    <label htmlFor="p-history" className="form-label">
                      Medical History (comma-separated)
                    </label>
                    <textarea
                      id="p-history"
                      name="medicalHistory"
                      className="form-control"
                      rows={2}
                      placeholder="e.g. Diabetes, Hypertension"
                      value={form.medicalHistory}
                      onChange={handleChange}
                    />
                  </div>

                  {/* Admission Status */}
                  <div className="col-12">
                    <div className="form-check">
                      <input
                        id="p-admitted"
                        name="isAdmitted"
                        type="checkbox"
                        className="form-check-input"
                        checked={form.isAdmitted}
                        onChange={handleChange}
                      />
                      <label htmlFor="p-admitted" className="form-check-label">
                        Currently Admitted
                      </label>
                    </div>
                  </div>

                  {/* Submit */}
                  <div className="col-12 d-flex gap-2 mt-2">
                    <button
                      id="patient-submit"
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Saving...
                        </>
                      ) : isEdit ? (
                        'Update Patient'
                      ) : (
                        'Add Patient'
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => navigate('/patients')}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default PatientForm;

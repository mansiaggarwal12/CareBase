import { useState, useEffect, useRef } from 'react';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import api from '../services/api';

function Records() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileRef = useRef(null);

  const EMPTY_FORM = {
    patient: '',
    doctor: '',
    diagnosis: '',
    prescription: '',
    notes: '',
  };
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchRecords = async () => {
    try {
      const res = await api.get('/records');
      setRecords(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
    Promise.all([api.get('/patients'), api.get('/doctors')]).then(([pRes, dRes]) => {
      setPatients(pRes.data.patients || []);
      setDoctors(dRes.data);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('patient', form.patient);
      formData.append('doctor', form.doctor);
      formData.append('diagnosis', form.diagnosis);
      formData.append('prescription', form.prescription);
      formData.append('notes', form.notes);

      if (fileRef.current?.files[0]) {
        formData.append('reportFile', fileRef.current.files[0]);
      }

      // Use XMLHttpRequest to track upload progress
      await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const token = localStorage.getItem('carebase_token');

        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            setUploadProgress(Math.round((event.loaded / event.total) * 100));
          }
        });

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            const err = JSON.parse(xhr.responseText);
            reject(new Error(err.message || 'Upload failed'));
          }
        };

        xhr.onerror = () => reject(new Error('Network error'));

        xhr.open('POST', '/api/records');
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
        xhr.send(formData);
      });

      setShowForm(false);
      setForm(EMPTY_FORM);
      setUploadProgress(0);
      fetchRecords();
    } catch (err) {
      setFormError(err.message || 'Failed to save record');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this medical record?')) return;
    try {
      await api.delete(`/records/${id}`);
      fetchRecords();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <>
      <Topbar title="Medical Records" />
      <div className="page-content">
        <ErrorAlert message={error} onDismiss={() => setError('')} />

        {/* Add Record Form */}
        {showForm && (
          <div className="form-card mb-4">
            <h5 className="mb-3">Add Medical Record</h5>
            <ErrorAlert message={formError} onDismiss={() => setFormError('')} />
            <form onSubmit={handleSubmit} id="record-form">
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
                      <option key={p._id} value={p._id}>{p.name}</option>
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
                      <option key={d._id} value={d._id}>Dr. {d.name}</option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label">Diagnosis *</label>
                  <input
                    className="form-control"
                    value={form.diagnosis}
                    onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Prescription</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="List medications..."
                    value={form.prescription}
                    onChange={(e) => setForm({ ...form, prescription: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Upload Report (PDF or Image, max 5MB)</label>
                  <input
                    id="record-file"
                    type="file"
                    className="form-control"
                    ref={fileRef}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </div>

                {/* Upload progress bar */}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="col-12">
                    <div className="progress">
                      <div
                        className="progress-bar progress-bar-striped progress-bar-animated"
                        style={{ width: `${uploadProgress}%` }}
                      >
                        {uploadProgress}%
                      </div>
                    </div>
                  </div>
                )}

                <div className="col-12 d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Record'}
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
            <h5>Medical Records ({records.length})</h5>
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setShowForm(true)}
            >
              + Add Record
            </button>
          </div>

          {loading ? (
            <Spinner />
          ) : records.length === 0 ? (
            <div className="text-center py-5 text-secondary">No records found.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Diagnosis</th>
                    <th>Prescription</th>
                    <th>Report</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, idx) => (
                    <tr key={r._id}>
                      <td className="text-secondary">{idx + 1}</td>
                      <td>{r.patient?.name}</td>
                      <td>Dr. {r.doctor?.name}</td>
                      <td>{r.diagnosis}</td>
                      <td className="text-truncate-2" style={{ maxWidth: 150 }}>
                        {r.prescription || '—'}
                      </td>
                      <td>
                        {r.reportFile ? (
                          <a
                            href={`/api/records/download/${r.reportFile}`}
                            className="btn btn-sm btn-outline-secondary"
                            target="_blank"
                            rel="noreferrer"
                          >
                            📄 {r.reportFileName || 'Download'}
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(r._id)}
                        >
                          Delete
                        </button>
                      </td>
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

export default Records;

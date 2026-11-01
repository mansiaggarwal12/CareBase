import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import Spinner from '../components/Spinner';
import ErrorAlert from '../components/ErrorAlert';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [admissionFilter, setAdmissionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 8 };
      if (search) params.name = search;
      if (admissionFilter !== '') params.isAdmitted = admissionFilter;

      const res = await api.get('/patients', { params });
      setPatients(res.data.patients);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [page, admissionFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPatients();
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete patient "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/patients/${id}`);
      fetchPatients();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const getStatusBadge = (admitted) =>
    admitted ? (
      <span className="badge bg-danger">Admitted</span>
    ) : (
      <span className="badge bg-success">Outpatient</span>
    );

  return (
    <>
      <Topbar title="Patients" />
      <div className="page-content">
        <ErrorAlert message={error} onDismiss={() => setError('')} />

        <div className="table-card">
          <div className="table-header">
            <h5>All Patients ({total})</h5>

            {/* Search & filter */}
            <div className="d-flex gap-2 flex-wrap">
              <form onSubmit={handleSearch} className="d-flex gap-2">
                <input
                  id="patient-search"
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search by name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: 180 }}
                />
                <button type="submit" className="btn btn-sm btn-outline-primary">
                  Search
                </button>
              </form>

              <select
                id="admission-filter"
                className="form-select form-select-sm"
                style={{ width: 150 }}
                value={admissionFilter}
                onChange={(e) => {
                  setAdmissionFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Patients</option>
                <option value="true">Admitted</option>
                <option value="false">Outpatient</option>
              </select>

              <Link to="/patients/new" className="btn btn-sm btn-primary">
                + Add Patient
              </Link>
            </div>
          </div>

          {loading ? (
            <Spinner />
          ) : patients.length === 0 ? (
            <div className="text-center py-5 text-secondary">
              No patients found. <Link to="/patients/new">Add one?</Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Contact</th>
                    <th>Doctor</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p, idx) => (
                    <tr key={p._id}>
                      <td className="text-secondary">{(page - 1) * 8 + idx + 1}</td>
                      <td className="fw-semibold">{p.name}</td>
                      <td>{p.age}</td>
                      <td>{p.gender}</td>
                      <td>{p.contact}</td>
                      <td>
                        {p.assignedDoctor
                          ? p.assignedDoctor.name
                          : <span className="text-secondary">Unassigned</span>}
                      </td>
                      <td>{getStatusBadge(p.isAdmitted)}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => navigate(`/patients/${p._id}`)}
                          >
                            View
                          </button>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => navigate(`/patients/${p._id}/edit`)}
                          >
                            Edit
                          </button>
                          {user?.role === 'admin' && (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(p._id, p.name)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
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

export default Patients;

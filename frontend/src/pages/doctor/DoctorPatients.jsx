import React, { useState, useEffect, useCallback } from 'react';
import { doctorsAPI } from '../../api/doctors';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import SearchBar from '../../components/common/SearchBar';
import ErrorMessage from '../../components/common/ErrorMessage';
import Avatar from '../../components/common/Avatar';
import useDebounce from '../../hooks/useDebounce';

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await doctorsAPI.getPatients();
      const d = res.data;
      setPatients(d.data || d || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your patients');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const filteredPatients = patients.filter((p) => {
    if (!debouncedSearch) return true;
    const q = debouncedSearch.toLowerCase();
    const name = p.userId?.name?.toLowerCase() || '';
    const email = p.userId?.email?.toLowerCase() || '';
    const bloodGroup = p.bloodGroup?.toLowerCase() || '';
    return name.includes(q) || email.includes(q) || bloodGroup.includes(q);
  });

  const columns = [
    {
      key: 'patient',
      label: 'Patient',
      render: (_, row) => (
        <div className="flex items-center space-x-3">
          <Avatar name={row.userId?.name} size="sm" src={row.userId?.profileImage} />
          <div>
            <p className="font-semibold text-gray-800 dark:text-slate-100">{row.userId?.name || '--'}</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">{row.userId?.email || '--'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'gender',
      label: 'Gender',
      render: (v) => (v ? v.charAt(0).toUpperCase() + v.slice(1) : '--'),
    },
    {
      key: 'bloodGroup',
      label: 'Blood Group',
      render: (v) => (
        <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300">
          {v || 'N/A'}
        </span>
      ),
    },
    {
      key: 'dateOfBirth',
      label: 'Date of Birth',
      render: (v) => (v ? new Date(v).toLocaleDateString() : '--'),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => (
        <button
          onClick={() => {
            setSelectedPatient(row);
            setModalOpen(true);
          }}
          className="text-xs px-3 py-1 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg transition"
        >
          Medical History
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <SearchBar
          onSearch={setSearch}
          placeholder="Search by patient name, email or blood group..."
          className="w-80"
        />
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Showing {filteredPatients.length} patient{filteredPatients.length === 1 ? '' : 's'}
        </p>
      </div>

      <ErrorMessage message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable
          columns={columns}
          data={filteredPatients}
          loading={loading}
          emptyMessage="No assigned patients found."
        />
      </div>

      {/* Patient Record Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Patient Medical Profile"
        size="lg"
      >
        {selectedPatient && (
          <div className="space-y-6 text-sm">
            <div className="flex items-center space-x-4 border-b border-gray-100 dark:border-slate-800 pb-4">
              <Avatar
                name={selectedPatient.userId?.name}
                size="lg"
                src={selectedPatient.userId?.profileImage}
              />
              <div>
                <h3 className="text-base font-bold text-gray-800 dark:text-slate-100">
                  {selectedPatient.userId?.name || 'Unnamed'}
                </h3>
                <p className="text-xs text-gray-500 dark:text-slate-400">{selectedPatient.userId?.email || '--'}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Phone: {selectedPatient.userId?.phone || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Gender</span>
                <span className="text-gray-800 dark:text-slate-100 font-medium">
                  {selectedPatient.gender
                    ? selectedPatient.gender.charAt(0).toUpperCase() + selectedPatient.gender.slice(1)
                    : '--'}
                </span>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Blood Group</span>
                <span className="text-red-600 font-semibold">{selectedPatient.bloodGroup || '--'}</span>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Date of Birth</span>
                <span className="text-gray-800 dark:text-slate-100 font-medium">
                  {selectedPatient.dateOfBirth
                    ? new Date(selectedPatient.dateOfBirth).toLocaleDateString()
                    : '--'}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-3 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Address</span>
                <span className="text-gray-800 dark:text-slate-100 font-medium">
                  {selectedPatient.address || 'No residential address on file'}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-800 dark:text-slate-100 mb-2 flex items-center space-x-1">
                <span>📋</span>
                <span>Medical History / Known Conditions</span>
              </h4>
              {selectedPatient.medicalHistory && selectedPatient.medicalHistory.length > 0 ? (
                <ul className="divide-y divide-gray-100 dark:divide-slate-800 bg-gray-50 dark:bg-slate-800/60 rounded-lg border border-gray-100 dark:border-slate-800 px-4 py-2">
                  {selectedPatient.medicalHistory.map((item, idx) => (
                    <li key={idx} className="py-2 flex items-center space-x-2 text-gray-700 dark:text-slate-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary-500"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-gray-400 dark:text-slate-500 italic text-xs bg-gray-50 dark:bg-slate-800/60 p-4 rounded-lg">
                  No recorded medical conditions or history.
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn-secondary text-xs py-1.5 px-4"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DoctorPatients;

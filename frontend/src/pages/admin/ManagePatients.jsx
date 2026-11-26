import React, { useState, useEffect, useCallback } from 'react';
import { patientsAPI } from '../../api/patients';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import useDebounce from '../../hooks/useDebounce';

const ManagePatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await patientsAPI.getAll(params);
      const d = res.data;
      setPatients(d.data || d || []);
      setTotalPages(d.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const columns = [
    { key: 'userId', label: 'Name', render: (v) => v?.name || '--' },
    { key: 'userId', label: 'Email', render: (v) => v?.email || '--' },
    { key: 'gender', label: 'Gender', render: (v) => v ? v.charAt(0).toUpperCase() + v.slice(1) : '--' },
    { key: 'bloodGroup', label: 'Blood Group', render: (v) => v || '--' },
    { key: 'userId', label: 'Status', render: (v) => <Badge status={v?.isActive ? 'active' : 'inactive'} label={v?.isActive ? 'Active' : 'Inactive'} /> },
    {
      key: '_id', label: 'Actions', render: (_, row) => (
        <button onClick={(e) => { e.stopPropagation(); setSelectedPatient(row); setModalOpen(true); }}
          className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200">View</button>
      )
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <SearchBar onSearch={setSearch} placeholder="Search patients..." className="w-72" />
      </div>
      <ErrorMessage message={error} />
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable columns={columns} data={patients} loading={loading} emptyMessage="No patients found" />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Patient Details">
        {selectedPatient && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Name:</span><p>{selectedPatient.userId?.name || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Email:</span><p>{selectedPatient.userId?.email || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Phone:</span><p>{selectedPatient.userId?.phone || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Gender:</span><p>{selectedPatient.gender || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Blood Group:</span><p>{selectedPatient.bloodGroup || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">DOB:</span><p>{selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toLocaleDateString() : '--'}</p></div>
              <div className="col-span-2"><span className="font-medium text-gray-500 dark:text-slate-400">Address:</span><p>{selectedPatient.address || '--'}</p></div>
            </div>
            {selectedPatient.medicalHistory?.length > 0 && (
              <div>
                <span className="font-medium text-gray-500 dark:text-slate-400">Medical History:</span>
                <ul className="mt-1 list-disc list-inside text-gray-700 dark:text-slate-200">
                  {selectedPatient.medicalHistory.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManagePatients;

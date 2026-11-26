import React, { useState, useEffect, useCallback } from 'react';
import { appointmentsAPI } from '../../api/appointments';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';

const ManageAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      if (dateFilter) params.date = dateFilter;
      const res = await appointmentsAPI.getAll(params);
      const d = res.data;
      setAppointments(d.data || d || []);
      setTotalPages(d.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, dateFilter]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleUpdateStatus = async (appt, newStatus) => {
    if (!confirm(`Change appointment status to "${newStatus}"?`)) return;
    try {
      await appointmentsAPI.updateStatus(appt._id, newStatus);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const columns = [
    { key: 'patientId', label: 'Patient', render: (_, row) => row.patientId?.userId?.name || '--' },
    { key: 'doctorId', label: 'Doctor', render: (_, row) => row.doctorId?.userId?.name || '--' },
    { key: 'appointmentDate', label: 'Date', render: (v) => v ? new Date(v).toLocaleDateString() : '--' },
    { key: 'appointmentTime', label: 'Time' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
    {
      key: '_id', label: 'Actions', render: (_, row) => (
        <div className="flex flex-wrap gap-1">
          <button onClick={(e) => { e.stopPropagation(); setSelectedAppt(row); setModalOpen(true); }}
            className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200">View</button>
          {row.status === 'pending' && (
            <>
              <button onClick={(e) => { e.stopPropagation(); handleUpdateStatus(row, 'approved'); }}
                className="text-xs px-2 py-1 rounded bg-green-100 dark:bg-green-950/60 hover:bg-green-200 dark:hover:bg-green-900/60 text-green-700 dark:text-green-300">Approve</button>
              <button onClick={(e) => { e.stopPropagation(); handleUpdateStatus(row, 'rejected'); }}
                className="text-xs px-2 py-1 rounded bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300">Reject</button>
            </>
          )}
        </div>
      )
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap gap-4 items-center mb-6">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
          <option value="">All Statuses</option>
          {['pending','approved','rejected','completed','cancelled'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
        <input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}
          className="border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
        {(statusFilter || dateFilter) && (
          <button onClick={() => { setStatusFilter(''); setDateFilter(''); setPage(1); }} className="text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 underline">Clear filters</button>
        )}
      </div>
      <ErrorMessage message={error} />
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable columns={columns} data={appointments} loading={loading} emptyMessage="No appointments found" />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Appointment Details">
        {selectedAppt && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Patient:</span><p>{selectedAppt.patientId?.userId?.name || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Doctor:</span><p>{selectedAppt.doctorId?.userId?.name || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Date:</span><p>{selectedAppt.appointmentDate ? new Date(selectedAppt.appointmentDate).toLocaleDateString() : '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Time:</span><p>{selectedAppt.appointmentTime || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Status:</span><p><Badge status={selectedAppt.status} /></p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Created:</span><p>{selectedAppt.createdAt ? new Date(selectedAppt.createdAt).toLocaleString() : '--'}</p></div>
              <div className="col-span-2"><span className="font-medium text-gray-500 dark:text-slate-400">Reason:</span><p>{selectedAppt.reason || '--'}</p></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageAppointments;

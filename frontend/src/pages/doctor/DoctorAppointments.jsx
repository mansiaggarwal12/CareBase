import React, { useState, useEffect, useCallback } from 'react';
import { appointmentsAPI } from '../../api/appointments';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DoctorAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await appointmentsAPI.getAll({
        page,
        limit: 10,
        status: statusFilter || undefined,
        sort: 'appointmentDate',
        order: 'desc',
      });
      const d = res.data;
      setAppointments(d.data || d || []);
      setTotalPages(d.totalPages || Math.ceil((d.total || 0) / 10) || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch doctor appointments');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleStatusUpdate = async (id, newStatus) => {
    if (!window.confirm(`Are you sure you want to mark this appointment as ${newStatus}?`)) return;
    setActionLoading(true);
    try {
      await appointmentsAPI.updateStatus(id, newStatus);
      await fetchAppointments();
      if (selectedAppt && selectedAppt._id === id) {
        setSelectedAppt((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert(err.response?.data?.message || `Failed to update status to ${newStatus}`);
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: 'patient',
      label: 'Patient',
      render: (_, row) => (
        <div>
          <p className="font-medium text-gray-800 dark:text-slate-100">
            {row.patientId?.userId?.name || row.patientName || 'Unknown Patient'}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {row.patientId?.userId?.phone || row.patientId?.userId?.email || '--'}
          </p>
        </div>
      ),
    },
    {
      key: 'appointmentDate',
      label: 'Date & Time',
      render: (v, row) => (
        <div>
          <p className="text-gray-800 dark:text-slate-100">{v ? new Date(v).toLocaleDateString() : '--'}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400">{row.appointmentTime || '--'}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (v) => <span className="truncate max-w-xs block">{v || '--'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (v) => <Badge status={v} />,
    },
    {
      key: '_id',
      label: 'Actions',
      render: (id, row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSelectedAppt(row);
              setModalOpen(true);
            }}
            className="text-xs px-2.5 py-1 rounded bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 transition"
          >
            View
          </button>
          {row.status === 'pending' && (
            <>
              <button
                disabled={actionLoading}
                onClick={() => handleStatusUpdate(id, 'approved')}
                className="text-xs px-2.5 py-1 rounded bg-green-100 dark:bg-green-950/60 hover:bg-green-200 dark:hover:bg-green-900/60 text-green-700 dark:text-green-300 transition"
              >
                Approve
              </button>
              <button
                disabled={actionLoading}
                onClick={() => handleStatusUpdate(id, 'rejected')}
                className="text-xs px-2.5 py-1 rounded bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300 transition"
              >
                Reject
              </button>
            </>
          )}
          {row.status === 'approved' && (
            <button
              disabled={actionLoading}
              onClick={() => handleStatusUpdate(id, 'completed')}
              className="text-xs px-2.5 py-1 rounded bg-blue-100 dark:bg-blue-950/60 hover:bg-blue-200 text-blue-700 dark:text-blue-300 transition"
            >
              Complete
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <label className="text-sm font-medium text-gray-600 dark:text-slate-300">Filter by Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-900"
          >
            <option value="">All Appointments</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable
          columns={columns}
          data={appointments}
          loading={loading}
          emptyMessage="No appointments scheduled for you."
        />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Appointment Detail Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Appointment Information"
      >
        {selectedAppt && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">PATIENT NAME</p>
                <p className="text-gray-800 dark:text-slate-100 font-semibold mt-0.5">
                  {selectedAppt.patientId?.userId?.name || '--'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">STATUS</p>
                <div className="mt-0.5">
                  <Badge status={selectedAppt.status} />
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">DATE</p>
                <p className="text-gray-800 dark:text-slate-100 mt-0.5">
                  {selectedAppt.appointmentDate
                    ? new Date(selectedAppt.appointmentDate).toLocaleDateString()
                    : '--'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">TIME SLOT</p>
                <p className="text-gray-800 dark:text-slate-100 mt-0.5">{selectedAppt.appointmentTime || '--'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">PHONE</p>
                <p className="text-gray-800 dark:text-slate-100 mt-0.5">
                  {selectedAppt.patientId?.userId?.phone || '--'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">EMAIL</p>
                <p className="text-gray-800 dark:text-slate-100 mt-0.5">
                  {selectedAppt.patientId?.userId?.email || '--'}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">REASON FOR VISIT</p>
              <div className="bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800 rounded-lg p-3 mt-1 text-gray-700 dark:text-slate-200">
                {selectedAppt.reason || 'No description provided.'}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              {selectedAppt.status === 'pending' && (
                <>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusUpdate(selectedAppt._id, 'approved')}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    Approve
                  </button>
                  <button
                    disabled={actionLoading}
                    onClick={() => handleStatusUpdate(selectedAppt._id, 'rejected')}
                    className="btn-danger text-xs py-1.5 px-3"
                  >
                    Reject
                  </button>
                </>
              )}
              {selectedAppt.status === 'approved' && (
                <button
                  disabled={actionLoading}
                  onClick={() => handleStatusUpdate(selectedAppt._id, 'completed')}
                  className="btn-primary text-xs py-1.5 px-3"
                >
                  Mark Completed
                </button>
              )}
              <button
                onClick={() => setModalOpen(false)}
                className="btn-secondary text-xs py-1.5 px-3"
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

export default DoctorAppointments;

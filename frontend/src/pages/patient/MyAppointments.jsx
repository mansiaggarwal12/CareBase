import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await appointmentsAPI.getMyAppointments({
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
      setError(err.response?.data?.message || 'Failed to fetch your appointments');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    setCancellingId(id);
    try {
      await appointmentsAPI.updateStatus(id, 'cancelled');
      await fetchAppointments();
      if (selectedAppt && selectedAppt._id === id) {
        setSelectedAppt((prev) => ({ ...prev, status: 'cancelled' }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel appointment');
    } finally {
      setCancellingId(null);
    }
  };

  const columns = [
    {
      key: 'doctor',
      label: 'Doctor',
      render: (_, row) => (
        <div>
          <p className="font-semibold text-gray-800 dark:text-slate-100">
            Dr. {row.doctorId?.userId?.name || row.doctorName || 'Specialist'}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {row.doctorId?.specialization || 'General Consultation'}
          </p>
        </div>
      ),
    },
    {
      key: 'appointmentDate',
      label: 'Date & Time',
      render: (v, row) => (
        <div>
          <p className="text-gray-800 dark:text-slate-100 font-medium">
            {v ? new Date(v).toLocaleDateString() : '--'}
          </p>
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
            Details
          </button>
          {row.status === 'pending' && (
            <button
              disabled={cancellingId === id}
              onClick={() => handleCancel(id)}
              className="text-xs px-2.5 py-1 rounded bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 transition"
            >
              {cancellingId === id ? 'Cancelling...' : 'Cancel'}
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">My Appointments</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">View upcoming, past, and cancelled visits.</p>
        </div>
        <Link to="/patient/doctors" className="btn-primary text-sm flex items-center space-x-1">
          <span>+</span>
          <span>Book New Appointment</span>
        </Link>
      </div>

      <div className="flex items-center space-x-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
        <label className="text-sm font-medium text-gray-600 dark:text-slate-300">Filter by Status:</label>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white dark:bg-slate-900"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <ErrorMessage message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable
          columns={columns}
          data={appointments}
          loading={loading}
          emptyMessage="You have no appointments on record."
        />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Details Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Appointment Information"
      >
        {selectedAppt && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">DOCTOR</p>
                <p className="text-gray-800 dark:text-slate-100 font-semibold mt-0.5">
                  Dr. {selectedAppt.doctorId?.userId?.name || selectedAppt.doctorName || 'Specialist'}
                </p>
                <p className="text-xs text-primary-600">
                  {selectedAppt.doctorId?.specialization || 'General Consultation'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">STATUS</p>
                <div className="mt-0.5">
                  <Badge status={selectedAppt.status} />
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">SCHEDULED DATE</p>
                <p className="text-gray-800 dark:text-slate-100 mt-0.5">
                  {selectedAppt.appointmentDate
                    ? new Date(selectedAppt.appointmentDate).toLocaleDateString()
                    : '--'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">SCHEDULED TIME</p>
                <p className="text-gray-800 dark:text-slate-100 mt-0.5">{selectedAppt.appointmentTime || '--'}</p>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">REASON FOR VISIT</p>
              <div className="bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800 rounded-lg p-3 mt-1 text-gray-700 dark:text-slate-200">
                {selectedAppt.reason || 'None provided.'}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              {selectedAppt.status === 'pending' && (
                <button
                  disabled={cancellingId === selectedAppt._id}
                  onClick={() => handleCancel(selectedAppt._id)}
                  className="btn-danger text-xs py-1.5 px-3"
                >
                  {cancellingId === selectedAppt._id ? 'Cancelling...' : 'Cancel Appointment'}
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

export default MyAppointments;

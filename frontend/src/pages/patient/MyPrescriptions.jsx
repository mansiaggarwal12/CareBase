import React, { useState, useEffect, useCallback } from 'react';
import { prescriptionsAPI } from '../../api/prescriptions';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MyPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await prescriptionsAPI.getMyPrescriptions({
        page,
        limit: 10,
        sort: 'createdAt',
        order: 'desc',
      });
      const d = res.data;
      setPrescriptions(d.data || d || []);
      setTotalPages(d.totalPages || Math.ceil((d.total || 0) / 10) || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your prescriptions');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  const columns = [
    {
      key: 'doctor',
      label: 'Doctor',
      render: (_, row) => (
        <div>
          <p className="font-semibold text-gray-800 dark:text-slate-100">
            Dr. {row.doctorId?.userId?.name || 'Doctor'}
          </p>
          <p className="text-xs text-primary-600">
            {row.doctorId?.specialization || 'Specialist'}
          </p>
        </div>
      ),
    },
    {
      key: 'diagnosis',
      label: 'Diagnosis',
      render: (v) => <span className="font-medium text-gray-800 dark:text-slate-100">{v || '--'}</span>,
    },
    {
      key: 'medicines',
      label: 'Prescribed Items',
      render: (v) => (
        <span className="text-xs bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full font-medium">
          {v?.length || 0} medications
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date Issued',
      render: (v) => (v ? new Date(v).toLocaleDateString() : '--'),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, row) => (
        <button
          onClick={() => {
            setSelectedPrescription(row);
            setModalOpen(true);
          }}
          className="text-xs px-3 py-1 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition"
        >
          View Prescription
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">My Medical Prescriptions</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Review medication routines, dosage schedules, and doctor instructions.
        </p>
      </div>

      <ErrorMessage message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable
          columns={columns}
          data={prescriptions}
          loading={loading}
          emptyMessage="No prescriptions have been issued to you yet."
        />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Prescription View Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Official Medical Prescription"
        size="lg"
      >
        {selectedPrescription && (
          <div className="space-y-6 text-sm">
            <div className="flex justify-between items-start border-b border-gray-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs uppercase text-gray-400 dark:text-slate-500 font-semibold tracking-wider">
                  Attending Physician
                </span>
                <p className="text-base font-bold text-gray-800 dark:text-slate-100">
                  Dr. {selectedPrescription.doctorId?.userId?.name || 'Physician'}
                </p>
                <p className="text-xs text-primary-600">
                  {selectedPrescription.doctorId?.specialization || 'Clinical Specialist'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs uppercase text-gray-400 dark:text-slate-500 font-semibold tracking-wider">
                  Prescription Date
                </span>
                <p className="text-gray-800 dark:text-slate-100 font-medium">
                  {selectedPrescription.createdAt
                    ? new Date(selectedPrescription.createdAt).toLocaleDateString()
                    : '--'}
                </p>
              </div>
            </div>

            <div className="bg-primary-50 rounded-lg p-4 border border-primary-100">
              <span className="text-xs uppercase text-primary-600 font-semibold tracking-wider block mb-1">
                Clinical Diagnosis
              </span>
              <p className="text-primary-950 font-bold text-base">
                {selectedPrescription.diagnosis}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-800 dark:text-slate-100 mb-3 flex items-center space-x-1">
                <span>💊</span>
                <span>Medication Plan</span>
              </h4>
              <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-slate-800">
                <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-800 text-xs">
                  <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-500 dark:text-slate-400 uppercase">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-semibold">Medicine Name</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Dosage</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Timing / Frequency</th>
                      <th className="px-4 py-2.5 text-left font-semibold">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200">
                    {selectedPrescription.medicines?.map((med, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 font-bold text-gray-800 dark:text-slate-100">{med.name}</td>
                        <td className="px-4 py-2.5">{med.dosage || '--'}</td>
                        <td className="px-4 py-2.5">{med.frequency || '--'}</td>
                        <td className="px-4 py-2.5">{med.duration || '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedPrescription.instructions && (
              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 block mb-1">
                  Doctor Instructions:
                </span>
                <p className="text-gray-700 dark:text-slate-200 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg border border-gray-100 dark:border-slate-800">
                  {selectedPrescription.instructions}
                </p>
              </div>
            )}

            {selectedPrescription.notes && (
              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 block mb-1">
                  Advice / Notes:
                </span>
                <p className="text-gray-700 dark:text-slate-200 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg border border-gray-100 dark:border-slate-800">
                  {selectedPrescription.notes}
                </p>
              </div>
            )}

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

export default MyPrescriptions;

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { prescriptionsAPI } from '../../api/prescriptions';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const ManagePrescriptions = () => {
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
      const res = await prescriptionsAPI.getAll({
        page,
        limit: 10,
        sort: 'createdAt',
        order: 'desc',
      });
      const d = res.data;
      setPrescriptions(d.data || d || []);
      setTotalPages(d.totalPages || Math.ceil((d.total || 0) / 10) || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch prescriptions');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  const columns = [
    {
      key: 'patient',
      label: 'Patient',
      render: (_, row) => (
        <div>
          <p className="font-semibold text-gray-800 dark:text-slate-100">
            {row.patientId?.userId?.name || 'Patient'}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400">{row.patientId?.userId?.phone || '--'}</p>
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
      label: 'Medications',
      render: (v) => (
        <span className="text-xs bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 px-2 py-1 rounded-full font-medium">
          {v?.length || 0} item{v?.length === 1 ? '' : 's'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Issued Date',
      render: (v) => (v ? new Date(v).toLocaleDateString() : '--'),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <button
          onClick={() => {
            setSelectedPrescription(row);
            setModalOpen(true);
          }}
          className="text-xs px-3 py-1 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg transition"
        >
          View Details
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">Issued Prescriptions</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">Overview of all prescription records you created.</p>
        </div>
        <Link to="/doctor/prescriptions/new" className="btn-primary text-sm flex items-center space-x-1">
          <span>+</span>
          <span>Create Prescription</span>
        </Link>
      </div>

      <ErrorMessage message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable
          columns={columns}
          data={prescriptions}
          loading={loading}
          emptyMessage="No prescriptions written yet."
        />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Prescription View Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Prescription Details"
        size="lg"
      >
        {selectedPrescription && (
          <div className="space-y-6 text-sm">
            <div className="flex justify-between items-start border-b border-gray-100 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs uppercase text-gray-400 dark:text-slate-500 font-semibold tracking-wider">
                  Patient
                </span>
                <p className="text-base font-bold text-gray-800 dark:text-slate-100">
                  {selectedPrescription.patientId?.userId?.name || '--'}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {selectedPrescription.patientId?.userId?.email || '--'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs uppercase text-gray-400 dark:text-slate-500 font-semibold tracking-wider">
                  Date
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
              <p className="text-primary-950 font-semibold text-base">
                {selectedPrescription.diagnosis}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-800 dark:text-slate-100 mb-3">Prescribed Medications</h4>
              <div className="overflow-x-auto rounded-lg border border-gray-100 dark:border-slate-800">
                <table className="min-w-full divide-y divide-gray-100 dark:divide-slate-800 text-xs">
                  <thead className="bg-gray-50 dark:bg-slate-800/60 text-gray-500 dark:text-slate-400 uppercase">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-medium">Medicine</th>
                      <th className="px-4 py-2.5 text-left font-medium">Dosage</th>
                      <th className="px-4 py-2.5 text-left font-medium">Frequency</th>
                      <th className="px-4 py-2.5 text-left font-medium">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200">
                    {selectedPrescription.medicines?.map((med, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 font-semibold text-gray-800 dark:text-slate-100">{med.name}</td>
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
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 block mb-1">Instructions:</span>
                <p className="text-gray-700 dark:text-slate-200 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg border border-gray-100 dark:border-slate-800">
                  {selectedPrescription.instructions}
                </p>
              </div>
            )}

            {selectedPrescription.notes && (
              <div>
                <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 block mb-1">Clinical Notes:</span>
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

export default ManagePrescriptions;

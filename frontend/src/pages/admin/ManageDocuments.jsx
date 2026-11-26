import React, { useState, useEffect, useCallback } from 'react';
import { documentsAPI } from '../../api/documents';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';

const ManageDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await documentsAPI.getAll({ page, limit: 10 });
      const d = res.data;
      setDocuments(d.data || d || []);
      setTotalPages(d.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchDocuments(); }, [fetchDocuments]);

  const handleDelete = async (doc) => {
    if (!confirm(`Delete document "${doc.fileName}"?`)) return;
    try {
      await documentsAPI.delete(doc._id);
      fetchDocuments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete document');
    }
  };

  const columns = [
    { key: 'fileName', label: 'File Name' },
    { key: 'documentType', label: 'Type', render: (v) => <Badge status={v} /> },
    { key: 'patientId', label: 'Patient', render: (v) => v?.userId?.name || '--' },
    { key: 'uploadedBy', label: 'Uploaded By', render: (v) => v?.name || '--' },
    { key: 'createdAt', label: 'Uploaded', render: (v) => v ? new Date(v).toLocaleDateString() : '--' },
    {
      key: '_id', label: 'Actions', render: (_, row) => (
        <div className="flex space-x-2">
          {row.fileUrl && (
            <a href={row.fileUrl} target="_blank" rel="noopener noreferrer"
              className="text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-950/60 hover:bg-blue-200 text-blue-700 dark:text-blue-300">View</a>
          )}
          <button onClick={() => handleDelete(row)}
            className="text-xs px-2 py-1 rounded bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300">Delete</button>
        </div>
      )
    },
  ];

  return (
    <div>
      <ErrorMessage message={error} />
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable columns={columns} data={documents} loading={loading} emptyMessage="No documents found" />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default ManageDocuments;

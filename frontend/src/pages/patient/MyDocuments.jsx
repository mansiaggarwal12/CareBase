import React, { useState, useEffect, useCallback } from 'react';
import { documentsAPI } from '../../api/documents';
import DataTable from '../../components/common/DataTable';
import Pagination from '../../components/common/Pagination';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DOC_TYPES = [
  { value: 'report', label: 'Lab Report' },
  { value: 'prescription', label: 'Prescription Scan' },
  { value: 'scan', label: 'X-Ray / MRI / Scan' },
  { value: 'other', label: 'Other Document' },
];

const MyDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState('report');

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await documentsAPI.getMyDocuments({
        page,
        limit: 10,
        sort: 'createdAt',
        order: 'desc',
      });
      const d = res.data;
      setDocuments(d.data || d || []);
      setTotalPages(d.totalPages || Math.ceil((d.total || 0) / 10) || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load medical documents');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setUploadError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setUploadError('');
    setUploadSuccess('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('document', file);
    formData.append('documentType', documentType);

    try {
      await documentsAPI.upload(formData);
      setUploadSuccess('Document uploaded successfully!');
      setFile(null);
      // Reset file input element
      const fileInput = document.getElementById('document-file-input');
      if (fileInput) fileInput.value = '';
      fetchDocuments();
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await documentsAPI.delete(id);
      fetchDocuments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete document');
    }
  };

  const columns = [
    {
      key: 'fileName',
      label: 'Document File',
      render: (v, row) => (
        <div className="flex items-center space-x-2">
          <span className="text-xl">📄</span>
          <div>
            <p className="font-semibold text-gray-800 dark:text-slate-100 text-sm">{v}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500">
              {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : '--'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'documentType',
      label: 'Category',
      render: (v) => <Badge status={v} />,
    },
    {
      key: 'uploadedBy',
      label: 'Uploaded By',
      render: (v) => v?.name || 'Self',
    },
    {
      key: '_id',
      label: 'Actions',
      render: (id, row) => (
        <div className="flex items-center space-x-2">
          {row.fileUrl && (
            <a
              href={row.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition"
            >
              View / Download
            </a>
          )}
          <button
            onClick={() => handleDelete(id, row.fileName)}
            className="text-xs px-2.5 py-1 rounded bg-red-50 dark:bg-red-950/40 text-red-600 hover:bg-red-100 transition"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">My Medical Records & Documents</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Upload and organize lab reports, scans, discharge summaries, and prescriptions safely.
        </p>
      </div>

      {/* Upload Box */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <h3 className="font-semibold text-gray-800 dark:text-slate-100 text-base mb-4 flex items-center space-x-2">
          <span>📤</span>
          <span>Upload New Record</span>
        </h3>

        {uploadSuccess && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/60 text-green-700 dark:text-green-300 rounded-lg text-sm">
            {uploadSuccess}
          </div>
        )}
        <ErrorMessage message={uploadError} />

        <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">
              Select File (PDF, PNG, JPG) <span className="text-red-500">*</span>
            </label>
            <input
              id="document-file-input"
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              className="w-full text-sm text-gray-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer border border-gray-200 dark:border-slate-700 rounded-lg p-1"
              required
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">Document Type</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="input-field"
            >
              {DOC_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={uploading}
              className="w-full btn-primary py-2.5 text-sm flex items-center justify-center space-x-1"
            >
              {uploading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <span>Upload</span>
              )}
            </button>
          </div>
        </form>
      </div>

      <ErrorMessage message={error} />

      {/* Documents List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable
          columns={columns}
          data={documents}
          loading={loading}
          emptyMessage="No documents uploaded yet."
        />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default MyDocuments;

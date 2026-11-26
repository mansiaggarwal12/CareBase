import React, { useState, useEffect, useCallback } from 'react';
import { usersAPI } from '../../api/users';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import Badge from '../../components/common/Badge';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import useDebounce from '../../hooks/useDebounce';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (roleFilter) params.role = roleFilter;
      const res = await usersAPI.getAll(params);
      const d = res.data;
      setUsers(d.data || d || []);
      setTotalPages(d.totalPages || Math.ceil((d.total || 0) / 10) || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, roleFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleActive = async (user) => {
    if (!confirm(`${user.isActive ? 'Deactivate' : 'Activate'} user "${user.name}"?`)) return;
    try {
      await usersAPI.toggleActive(user._id);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleDelete = async (user) => {
    if (!confirm(`Delete user "${user.name}"? This action cannot be undone.`)) return;
    try {
      await usersAPI.delete(user._id);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (v) => <Badge status={v} /> },
    { key: 'isActive', label: 'Status', render: (v) => <Badge status={v ? 'active' : 'inactive'} label={v ? 'Active' : 'Inactive'} /> },
    { key: 'createdAt', label: 'Joined', render: (v) => v ? new Date(v).toLocaleDateString() : '--' },
    {
      key: '_id', label: 'Actions', render: (_, row) => (
        <div className="flex space-x-2">
          <button onClick={(e) => { e.stopPropagation(); setSelectedUser(row); setModalOpen(true); }}
            className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200">View</button>
          <button onClick={(e) => { e.stopPropagation(); handleToggleActive(row); }}
            className={`text-xs px-2 py-1 rounded ${row.isActive ? 'bg-yellow-100 dark:bg-yellow-950/60 hover:bg-yellow-200 text-yellow-700 dark:text-yellow-300' : 'bg-green-100 dark:bg-green-950/60 hover:bg-green-200 dark:hover:bg-green-900/60 text-green-700 dark:text-green-300'}`}>
            {row.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleDelete(row); }}
            className="text-xs px-2 py-1 rounded bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300">Delete</button>
        </div>
      )
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap gap-4 items-center mb-6">
        <SearchBar onSearch={setSearch} placeholder="Search by name or email..." className="w-72" />
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="doctor">Doctor</option>
          <option value="patient">Patient</option>
        </select>
      </div>

      <ErrorMessage message={error} />

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable columns={columns} data={users} loading={loading} emptyMessage="No users found" />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* User detail modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="User Details">
        {selectedUser && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Name:</span><p className="text-gray-800 dark:text-slate-100">{selectedUser.name}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Email:</span><p className="text-gray-800 dark:text-slate-100">{selectedUser.email}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Role:</span><p><Badge status={selectedUser.role} /></p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Status:</span><p><Badge status={selectedUser.isActive ? 'active' : 'inactive'} label={selectedUser.isActive ? 'Active' : 'Inactive'} /></p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Phone:</span><p className="text-gray-800 dark:text-slate-100">{selectedUser.phone || '--'}</p></div>
              <div><span className="font-medium text-gray-500 dark:text-slate-400">Joined:</span><p className="text-gray-800 dark:text-slate-100">{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : '--'}</p></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManageUsers;

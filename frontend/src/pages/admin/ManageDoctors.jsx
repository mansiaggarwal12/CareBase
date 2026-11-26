import React, { useState, useEffect, useCallback } from 'react';
import { doctorsAPI } from '../../api/doctors';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import FormInput from '../../components/common/FormInput';
import ErrorMessage from '../../components/common/ErrorMessage';
import useDebounce from '../../hooks/useDebounce';

const emptyForm = {
  // User fields
  name: '', email: '', password: '', phone: '',
  // Doctor fields
  specialization: '', qualification: '', experience: '', consultationFee: '', biography: '',
};

const ManageDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const debouncedSearch = useDebounce(search, 300);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await doctorsAPI.getAll(params);
      const d = res.data;
      setDoctors(d.data || d || []);
      setTotalPages(d.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => { fetchDoctors(); }, [fetchDoctors]);

  const openAddModal = () => {
    setEditMode(false);
    setSelectedDoctor(null);
    setForm(emptyForm);
    setFormErrors({});
    setSubmitError('');
    setModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditMode(true);
    setSelectedDoctor(doc);
    setForm({
      name: doc.userId?.name || '',
      email: doc.userId?.email || '',
      password: '',
      phone: doc.userId?.phone || '',
      specialization: doc.specialization || '',
      qualification: doc.qualification || '',
      experience: doc.experience ?? '',
      consultationFee: doc.consultationFee ?? '',
      biography: doc.biography || '',
    });
    setFormErrors({});
    setSubmitError('');
    setModalOpen(true);
  };

  const handleDelete = async (doc) => {
    if (!confirm(`Delete doctor "${doc.userId?.name || 'this doctor'}"?`)) return;
    try {
      await doctorsAPI.delete(doc._id);
      fetchDoctors();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete doctor');
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!editMode && !form.name.trim()) errs.name = 'Name is required';
    if (!editMode && !form.email) errs.email = 'Email is required';
    if (!editMode && !form.password) errs.password = 'Password is required';
    if (!form.specialization.trim()) errs.specialization = 'Specialization is required';
    if (!form.qualification.trim()) errs.qualification = 'Qualification is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = {
        specialization: form.specialization,
        qualification: form.qualification,
        experience: Number(form.experience) || 0,
        consultationFee: Number(form.consultationFee) || 0,
        biography: form.biography,
      };
      if (!editMode) {
        Object.assign(payload, { name: form.name, email: form.email, password: form.password, phone: form.phone, role: 'doctor' });
        await doctorsAPI.create(payload);
      } else {
        await doctorsAPI.update(selectedDoctor._id, payload);
      }
      setModalOpen(false);
      fetchDoctors();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to save doctor');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'userId', label: 'Name', render: (v) => v?.name || '--' },
    { key: 'specialization', label: 'Specialization' },
    { key: 'qualification', label: 'Qualification' },
    { key: 'experience', label: 'Experience', render: (v) => `${v ?? 0} yrs` },
    { key: 'consultationFee', label: 'Fee', render: (v) => `$${v ?? 0}` },
    {
      key: '_id', label: 'Actions', render: (_, row) => (
        <div className="flex space-x-2">
          <button onClick={(e) => { e.stopPropagation(); openEditModal(row); }} className="text-xs px-2 py-1 rounded bg-blue-100 dark:bg-blue-950/60 hover:bg-blue-200 text-blue-700 dark:text-blue-300">Edit</button>
          <button onClick={(e) => { e.stopPropagation(); handleDelete(row); }} className="text-xs px-2 py-1 rounded bg-red-100 dark:bg-red-950/60 hover:bg-red-200 dark:hover:bg-red-900/60 text-red-700 dark:text-red-300">Delete</button>
        </div>
      )
    },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (formErrors[e.target.name]) setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  return (
    <div>
      <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
        <SearchBar onSearch={setSearch} placeholder="Search doctors..." className="w-72" />
        <button onClick={openAddModal} className="btn-primary">+ Add Doctor</button>
      </div>
      <ErrorMessage message={error} />
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <DataTable columns={columns} data={doctors} loading={loading} emptyMessage="No doctors found" />
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editMode ? 'Edit Doctor' : 'Add Doctor'} size="lg">
        <ErrorMessage message={submitError} />
        <form onSubmit={handleSubmit}>
          {!editMode && (
            <div className="border-b border-gray-100 dark:border-slate-800 pb-4 mb-4">
              <h3 className="text-sm font-semibold text-gray-600 dark:text-slate-300 mb-3">Account Information</h3>
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Full Name" name="name" value={form.name} onChange={handleChange} error={formErrors.name} required />
                <FormInput label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={formErrors.email} required />
                <FormInput label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={formErrors.password} required />
                <FormInput label="Phone" name="phone" value={form.phone} onChange={handleChange} />
              </div>
            </div>
          )}
          <h3 className="text-sm font-semibold text-gray-600 dark:text-slate-300 mb-3">Doctor Information</h3>
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} error={formErrors.specialization} required />
            <FormInput label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} error={formErrors.qualification} required />
            <FormInput label="Experience (years)" name="experience" type="number" value={form.experience} onChange={handleChange} />
            <FormInput label="Consultation Fee ($)" name="consultationFee" type="number" value={form.consultationFee} onChange={handleChange} />
          </div>
          <FormInput label="Biography" name="biography" type="textarea" value={form.biography} onChange={handleChange} rows={3} />
          <div className="flex justify-end space-x-3 mt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : editMode ? 'Update Doctor' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManageDoctors;

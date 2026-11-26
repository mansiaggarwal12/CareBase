import React, { useState, useEffect } from 'react';
import { patientsAPI } from '../../api/patients';
import { useAuth } from '../../hooks/useAuth';
import FormInput from '../../components/common/FormInput';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Avatar from '../../components/common/Avatar';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['male', 'female', 'other'];

const PatientProfile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    phone: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
    medicalHistory: [],
  });

  const [newCondition, setNewCondition] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await patientsAPI.getMyProfile();
        const p = res.data.data || res.data;
        if (p) {
          setProfile(p);
          setForm({
            phone: user?.phone || p.userId?.phone || '',
            dateOfBirth: p.dateOfBirth ? p.dateOfBirth.substring(0, 10) : '',
            gender: p.gender || '',
            bloodGroup: p.bloodGroup || '',
            address: p.address || '',
            medicalHistory: p.medicalHistory || [],
          });
        }
      } catch (err) {
        // Fallback: try getAll filtered by user
        try {
          const res = await patientsAPI.getAll({ limit: 1 });
          const list = res.data.data || res.data || [];
          const p = list[0];
          if (p) {
            setProfile(p);
            setForm({
              phone: user?.phone || p.userId?.phone || '',
              dateOfBirth: p.dateOfBirth ? p.dateOfBirth.substring(0, 10) : '',
              gender: p.gender || '',
              bloodGroup: p.bloodGroup || '',
              address: p.address || '',
              medicalHistory: p.medicalHistory || [],
            });
          }
        } catch {
          setError('Failed to fetch your patient profile details.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addMedicalCondition = () => {
    if (!newCondition.trim()) return;
    setForm((prev) => ({
      ...prev,
      medicalHistory: [...prev.medicalHistory, newCondition.trim()],
    }));
    setNewCondition('');
  };

  const removeMedicalCondition = (index) => {
    setForm((prev) => ({
      ...prev,
      medicalHistory: prev.medicalHistory.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setSuccess('');
    try {
      const payload = {};
      if (form.phone && form.phone.trim()) payload.phone = form.phone.trim();
      if (form.dateOfBirth) payload.dateOfBirth = form.dateOfBirth;
      if (form.gender) payload.gender = form.gender;
      if (form.bloodGroup) payload.bloodGroup = form.bloodGroup;
      if (form.address && form.address.trim()) payload.address = form.address.trim();
      if (Array.isArray(form.medicalHistory)) payload.medicalHistory = form.medicalHistory;

      let res;
      if (profile?._id) {
        res = await patientsAPI.update(profile._id, payload);
      } else {
        res = await patientsAPI.updateMyProfile(payload);
      }

      const updatedData = res.data?.data || res.data;
      if (updatedData) {
        setProfile(updatedData);
      } else {
        setProfile((prev) => ({ ...prev, ...payload }));
      }

      if (form.phone && form.phone !== user?.phone) {
        updateUser({ phone: form.phone });
      }

      setSuccess('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-6 mb-6">
          <div className="flex items-center space-x-4">
            <Avatar name={user?.name} size="xl" src={user?.profileImage} />
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">{user?.name}</h2>
              <p className="text-sm text-gray-500 dark:text-slate-400">{user?.email}</p>
              <span className="inline-flex mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 text-primary-700">
                Patient Account
              </span>
            </div>
          </div>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-primary text-sm">
              Edit Profile
            </button>
          )}
        </div>

        <ErrorMessage message={error} />
        <ErrorMessage message={submitError} />
        {success && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900/60 text-green-700 dark:text-green-300 rounded-lg text-sm">
            {success}
          </div>
        )}

        {editing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                label="Phone Number"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
              />
              <FormInput
                label="Date of Birth"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">Gender</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">Select gender...</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">Blood Group</label>
                <select
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">Select blood group...</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <FormInput
              label="Home / Residential Address"
              name="address"
              type="textarea"
              rows={2}
              value={form.address}
              onChange={handleChange}
              placeholder="Full street address, city, state"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">
                Medical History & Pre-existing Conditions
              </label>
              <div className="flex space-x-2 mb-3">
                <input
                  type="text"
                  placeholder="e.g. Type 2 Diabetes, Penicillin Allergy..."
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addMedicalCondition();
                    }
                  }}
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  onClick={addMedicalCondition}
                  className="btn-secondary text-sm px-4"
                >
                  Add
                </button>
              </div>

              {form.medicalHistory.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-slate-800/60 rounded-lg border border-gray-100 dark:border-slate-800">
                  {form.medicalHistory.map((item, idx) => (
                    <span
                      key={idx}
                      className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 text-xs px-3 py-1 rounded-full flex items-center space-x-1"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeMedicalCondition(idx)}
                        className="text-gray-400 dark:text-slate-500 hover:text-red-500 font-bold ml-1"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-secondary text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary text-sm flex items-center space-x-2"
              >
                {submitting && (
                  <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                )}
                <span>{submitting ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-slate-800/60 p-4 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Phone</span>
                <p className="text-gray-800 dark:text-slate-100 font-medium mt-1">{user?.phone || form.phone || '--'}</p>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/60 p-4 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">
                  Date of Birth
                </span>
                <p className="text-gray-800 dark:text-slate-100 font-medium mt-1">
                  {form.dateOfBirth ? new Date(form.dateOfBirth).toLocaleDateString() : '--'}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/60 p-4 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Gender</span>
                <p className="text-gray-800 dark:text-slate-100 font-medium mt-1 capitalize">{form.gender || '--'}</p>
              </div>
              <div className="bg-gray-50 dark:bg-slate-800/60 p-4 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">
                  Blood Group
                </span>
                <p className="text-red-600 font-bold mt-1">{form.bloodGroup || '--'}</p>
              </div>
              <div className="col-span-1 sm:col-span-2 bg-gray-50 dark:bg-slate-800/60 p-4 rounded-lg">
                <span className="text-xs font-semibold text-gray-400 dark:text-slate-500 block uppercase">Address</span>
                <p className="text-gray-800 dark:text-slate-100 font-medium mt-1">
                  {form.address || 'No residential address on file.'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-800 dark:text-slate-100 mb-2">Medical History & Allergies</h4>
              {form.medicalHistory && form.medicalHistory.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {form.medicalHistory.map((item, idx) => (
                    <span
                      key={idx}
                      className="bg-primary-50 text-primary-700 text-xs font-medium px-3 py-1 rounded-full border border-primary-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 dark:text-slate-500 italic text-xs">No medical history entries saved.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientProfile;

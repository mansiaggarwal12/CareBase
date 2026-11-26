import React, { useState, useEffect } from 'react';
import { doctorsAPI } from '../../api/doctors';
import { useAuth } from '../../hooks/useAuth';
import FormInput from '../../components/common/FormInput';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Avatar from '../../components/common/Avatar';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorProfile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    specialization: '',
    qualification: '',
    experience: '',
    consultationFee: '',
    biography: '',
    availability: [],
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Try to get the doctor profile for the current user
        const res = await doctorsAPI.getAll({ userId: user?._id, limit: 1 });
        const doctors = res.data.data || res.data || [];
        const doc = doctors[0];
        if (doc) {
          setProfile(doc);
          setForm({
            specialization: doc.specialization || '',
            qualification: doc.qualification || '',
            experience: doc.experience ?? '',
            consultationFee: doc.consultationFee ?? '',
            biography: doc.biography || '',
            availability: doc.availability || [],
          });
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAvailabilityChange = (idx, field, value) => {
    const updated = [...form.availability];
    updated[idx] = { ...updated[idx], [field]: value };
    setForm({ ...form, availability: updated });
  };

  const addAvailability = () => {
    setForm({ ...form, availability: [...form.availability, { day: 'Monday', startTime: '09:00', endTime: '17:00' }] });
  };

  const removeAvailability = (idx) => {
    setForm({ ...form, availability: form.availability.filter((_, i) => i !== idx) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setSubmitError('');
    setSuccess('');
    try {
      const updatePayload = {
        specialization: form.specialization,
        qualification: form.qualification,
        experience: Number(form.experience) || 0,
        consultationFee: Number(form.consultationFee) || 0,
        biography: form.biography,
        availability: form.availability,
      };
      const res = await doctorsAPI.update(profile._id, updatePayload);
      const updatedDoc = res.data?.data || res.data;
      if (updatedDoc) {
        setProfile(updatedDoc);
      } else {
        setProfile((prev) => ({ ...prev, ...updatePayload }));
      }
      setSuccess('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 mb-6">
        <div className="flex items-center space-x-4 mb-6">
          <Avatar name={user?.name} size="xl" src={user?.profileImage} />
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">{user?.name}</h2>
            <p className="text-gray-500 dark:text-slate-400 text-sm">{user?.email}</p>
            <p className="text-primary-600 text-sm font-medium">{profile?.specialization || 'Doctor'}</p>
          </div>
        </div>

        <ErrorMessage message={error} />
        {success && <div className="mb-4 p-3 bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 rounded-lg text-sm">{success}</div>}
        <ErrorMessage message={submitError} />

        {editing ? (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <FormInput label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} required />
              <FormInput label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} required />
              <FormInput label="Experience (years)" name="experience" type="number" value={form.experience} onChange={handleChange} />
              <FormInput label="Consultation Fee ($)" name="consultationFee" type="number" value={form.consultationFee} onChange={handleChange} />
            </div>
            <FormInput label="Biography" name="biography" type="textarea" value={form.biography} onChange={handleChange} rows={4} />

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-200">Availability</label>
                <button type="button" onClick={addAvailability} className="text-xs text-primary-600 hover:underline">+ Add Slot</button>
              </div>
              {form.availability.map((slot, idx) => (
                <div key={idx} className="flex gap-2 items-center mb-2">
                  <select value={slot.day} onChange={(e) => handleAvailabilityChange(idx, 'day', e.target.value)}
                    className="border border-gray-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-primary-500">
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <input type="time" value={slot.startTime} onChange={(e) => handleAvailabilityChange(idx, 'startTime', e.target.value)}
                    className="border border-gray-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <span className="text-gray-400 dark:text-slate-500 text-sm">to</span>
                  <input type="time" value={slot.endTime} onChange={(e) => handleAvailabilityChange(idx, 'endTime', e.target.value)}
                    className="border border-gray-300 dark:border-slate-700 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <button type="button" onClick={() => removeAvailability(idx)} className="text-red-400 hover:text-red-600">✕</button>
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-3">
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div><span className="text-gray-500 dark:text-slate-400">Specialization:</span><p className="font-medium">{profile?.specialization || '--'}</p></div>
              <div><span className="text-gray-500 dark:text-slate-400">Qualification:</span><p className="font-medium">{profile?.qualification || '--'}</p></div>
              <div><span className="text-gray-500 dark:text-slate-400">Experience:</span><p className="font-medium">{profile?.experience ?? '--'} years</p></div>
              <div><span className="text-gray-500 dark:text-slate-400">Consultation Fee:</span><p className="font-medium">${profile?.consultationFee ?? '--'}</p></div>
              <div><span className="text-gray-500 dark:text-slate-400">Phone:</span><p className="font-medium">{user?.phone || '--'}</p></div>
              <div><span className="text-gray-500 dark:text-slate-400">Email:</span><p className="font-medium">{user?.email}</p></div>
            </div>
            {profile?.biography && (
              <div className="mb-4 text-sm">
                <span className="text-gray-500 dark:text-slate-400">Biography:</span>
                <p className="text-gray-700 dark:text-slate-200 mt-1">{profile.biography}</p>
              </div>
            )}
            {profile?.availability?.length > 0 && (
              <div className="mb-4 text-sm">
                <span className="text-gray-500 dark:text-slate-400 font-medium">Availability:</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {profile.availability.map((slot, i) => (
                    <span key={i} className="bg-primary-50 text-primary-700 text-xs px-3 py-1 rounded-full">
                      {slot.day}: {slot.startTime} - {slot.endTime}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <button onClick={() => setEditing(true)} className="btn-primary mt-2">Edit Profile</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorProfile;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorsAPI } from '../../api/doctors';
import { appointmentsAPI } from '../../api/appointments';
import FormInput from '../../components/common/FormInput';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Avatar from '../../components/common/Avatar';

const DEFAULT_TIME_SLOTS = [
  { value: '09:00', label: '09:00 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '11:00', label: '11:00 AM' },
  { value: '13:00', label: '01:00 PM' },
  { value: '14:00', label: '02:00 PM' },
  { value: '15:00', label: '03:00 PM' },
  { value: '16:00', label: '04:00 PM' },
  { value: '17:00', label: '05:00 PM' },
];

const BookAppointment = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    appointmentDate: '',
    appointmentTime: DEFAULT_TIME_SLOTS[0].value,
    reason: '',
  });

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await doctorsAPI.getById(doctorId);
        setDoctor(res.data.data || res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctor profile details');
      } finally {
        setLoading(false);
      }
    };
    if (doctorId) fetchDoctor();
  }, [doctorId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.appointmentDate) {
      setSubmitError('Please select a preferred appointment date');
      return;
    }
    if (!form.reason.trim()) {
      setSubmitError('Please specify the reason for your appointment');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await appointmentsAPI.create({
        doctorId,
        appointmentDate: form.appointmentDate,
        appointmentTime: form.appointmentTime,
        reason: form.reason,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/patient/appointments');
      }, 2000);
    } catch (err) {
      const resp = err.response?.data;
      let msg = resp?.message || 'Failed to schedule appointment';
      if (resp?.errors && Array.isArray(resp.errors) && resp.errors.length > 0) {
        const errorList = resp.errors.map((e) => e.message || e.msg).filter(Boolean).join(', ');
        if (errorList) msg = errorList;
      }
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  if (success) {
    return (
      <div className="max-w-md mx-auto text-center py-16 bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800">
        <div className="text-5xl mb-4">🎉</div>
        <h3 className="text-xl font-bold text-gray-800 dark:text-slate-100 mb-2">Appointment Requested!</h3>
        <p className="text-gray-500 dark:text-slate-400 text-sm mb-4">
          Your appointment booking with Dr.{' '}
          {doctor?.userId?.name || doctor?.name || 'the specialist'} has been submitted and is
          pending doctor confirmation.
        </p>
        <p className="text-xs text-primary-600 font-medium">Redirecting to your appointments...</p>
      </div>
    );
  }

  const doctorName = doctor?.userId?.name || doctor?.name || 'Doctor';
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => navigate('/patient/doctors')}
          className="text-gray-500 dark:text-slate-400 hover:text-gray-700 text-sm flex items-center space-x-1"
        >
          <span>←</span>
          <span>Back to Browse Doctors</span>
        </button>
      </div>

      <ErrorMessage message={error} />
      <ErrorMessage message={submitError} />

      {doctor && (
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <Avatar name={doctorName} size="xl" src={doctor.userId?.profileImage} />
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">{doctorName}</h2>
            <p className="text-primary-600 font-medium text-sm">
              {doctor.specialization || 'Specialist'}
            </p>
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{doctor.qualification}</p>
            <div className="flex flex-wrap gap-4 text-xs text-gray-600 dark:text-slate-300 mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
              <div>
                <span className="text-gray-400 dark:text-slate-500">Experience:</span>{' '}
                <span className="font-semibold text-gray-700 dark:text-slate-200">{doctor.experience ?? 0} yrs</span>
              </div>
              <div>
                <span className="text-gray-400 dark:text-slate-500">Consultation Fee:</span>{' '}
                <span className="font-semibold text-green-700 dark:text-green-300">
                  ${doctor.consultationFee ?? 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6">
        <h3 className="text-base font-semibold text-gray-800 dark:text-slate-100 mb-4">Book Your Appointment</h3>

        {doctor?.availability && doctor.availability.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-100 rounded-lg text-xs text-blue-800">
            <span className="font-semibold block mb-1">Doctor's Regular Working Schedule:</span>
            <div className="flex flex-wrap gap-2">
              {doctor.availability.map((av, idx) => (
                <span key={idx} className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded shadow-xs border border-blue-200 dark:border-blue-900/60">
                  {av.day}: {av.startTime} - {av.endTime}
                </span>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Select Date"
              name="appointmentDate"
              type="date"
              value={form.appointmentDate}
              onChange={handleChange}
              min={todayStr}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">
                Preferred Time Slot <span className="text-red-500">*</span>
              </label>
              <select
                name="appointmentTime"
                value={form.appointmentTime}
                onChange={handleChange}
                className="input-field"
                required
              >
                {DEFAULT_TIME_SLOTS.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <FormInput
            label="Reason for Visit / Chief Complaint"
            name="reason"
            type="textarea"
            rows={4}
            value={form.reason}
            onChange={handleChange}
            placeholder="Please detail your symptoms, medical concerns, or reasons for this consultation..."
            required
          />

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate('/patient/doctors')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary flex items-center space-x-2"
            >
              {submitting && (
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              )}
              <span>{submitting ? 'Booking...' : 'Confirm Appointment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookAppointment;

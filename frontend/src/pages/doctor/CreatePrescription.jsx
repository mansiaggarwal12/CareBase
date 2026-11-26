import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentsAPI } from '../../api/appointments';
import { prescriptionsAPI } from '../../api/prescriptions';
import FormInput from '../../components/common/FormInput';
import ErrorMessage from '../../components/common/ErrorMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const emptyMedicine = { name: '', dosage: '', frequency: '', duration: '' };

const CreatePrescription = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loadingAppts, setLoadingAppts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [form, setForm] = useState({
    appointmentId: '',
    patientId: '',
    diagnosis: '',
    instructions: '',
    notes: '',
    medicines: [{ ...emptyMedicine }],
  });

  useEffect(() => {
    const fetchCompletedAppointments = async () => {
      try {
        // Fetch completed or approved appointments
        const res = await appointmentsAPI.getAll({ limit: 50 });
        const list = res.data.data || res.data || [];
        setAppointments(list);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load appointments list');
      } finally {
        setLoadingAppts(false);
      }
    };
    fetchCompletedAppointments();
  }, []);

  const handleAppointmentSelect = (e) => {
    const apptId = e.target.value;
    const selected = appointments.find((a) => a._id === apptId);
    setForm((prev) => ({
      ...prev,
      appointmentId: apptId,
      patientId: selected?.patientId?._id || selected?.patientId || '',
    }));
  };

  const handleMedicineChange = (index, field, value) => {
    const updated = [...form.medicines];
    updated[index] = { ...updated[index], [field]: value };
    setForm((prev) => ({ ...prev, medicines: updated }));
  };

  const addMedicineRow = () => {
    setForm((prev) => ({
      ...prev,
      medicines: [...prev.medicines, { ...emptyMedicine }],
    }));
  };

  const removeMedicineRow = (index) => {
    if (form.medicines.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.appointmentId) {
      setSubmitError('Please select an appointment');
      return;
    }
    if (!form.diagnosis.trim()) {
      setSubmitError('Diagnosis is required');
      return;
    }
    const hasValidMedicine = form.medicines.some((m) => m.name.trim());
    if (!hasValidMedicine) {
      setSubmitError('Please add at least one medication with a name');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      await prescriptionsAPI.create({
        appointmentId: form.appointmentId,
        patientId: form.patientId,
        diagnosis: form.diagnosis,
        instructions: form.instructions,
        notes: form.notes,
        medicines: form.medicines.filter((m) => m.name.trim()),
      });
      navigate('/doctor/prescriptions');
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to issue prescription');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAppts) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-slate-100">Issue New Prescription</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Write medical prescriptions with diagnosis and itemized dosages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/doctor/prescriptions')}
          className="btn-secondary text-sm"
        >
          Cancel
        </button>
      </div>

      <ErrorMessage message={error} />
      <ErrorMessage message={submitError} />

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 space-y-6">
        {/* Step 1: Appointment Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-200 mb-1">
            Select Appointment <span className="text-red-500">*</span>
          </label>
          <select
            value={form.appointmentId}
            onChange={handleAppointmentSelect}
            className="input-field"
            required
          >
            <option value="">Choose an appointment...</option>
            {appointments.map((appt) => {
              const patientName = appt.patientId?.userId?.name || appt.patientName || 'Patient';
              const dateStr = appt.appointmentDate
                ? new Date(appt.appointmentDate).toLocaleDateString()
                : '';
              return (
                <option key={appt._id} value={appt._id}>
                  {patientName} — {dateStr} ({appt.status}) - {appt.reason || 'General'}
                </option>
              );
            })}
          </select>
        </div>

        {/* Step 2: Clinical Diagnosis */}
        <div>
          <FormInput
            label="Clinical Diagnosis"
            name="diagnosis"
            value={form.diagnosis}
            onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
            placeholder="e.g. Acute Pharyngitis / Viral fever"
            required
          />
        </div>

        {/* Step 3: Prescribed Medications */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-200">
              Prescribed Medications <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={addMedicineRow}
              className="text-xs font-semibold text-primary-600 hover:text-primary-700 transition"
            >
              + Add Medication
            </button>
          </div>

          <div className="space-y-3">
            {form.medicines.map((med, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg border border-gray-100 dark:border-slate-800"
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    placeholder="Medicine Name (e.g. Amoxicillin)"
                    value={med.name}
                    onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                    className="input-field bg-white dark:bg-slate-900"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="Dosage (500mg)"
                    value={med.dosage}
                    onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                    className="input-field bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    placeholder="Frequency (1-0-1)"
                    value={med.frequency}
                    onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                    className="input-field bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="Duration (5 days)"
                    value={med.duration}
                    onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                    className="input-field bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="sm:col-span-1 text-center">
                  <button
                    type="button"
                    onClick={() => removeMedicineRow(idx)}
                    disabled={form.medicines.length === 1}
                    className="text-gray-400 dark:text-slate-500 hover:text-red-500 disabled:opacity-30 disabled:hover:text-gray-400 p-1"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 4: Advice & Instructions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput
            label="Specific Instructions"
            name="instructions"
            type="textarea"
            rows={3}
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            placeholder="e.g. Take after meals with plenty of warm water. Avoid cold beverages."
          />
          <FormInput
            label="Doctor's Private / Clinical Notes"
            name="notes"
            type="textarea"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="e.g. Follow-up required in 7 days if symptoms persist."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => navigate('/doctor/prescriptions')}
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
            <span>{submitting ? 'Creating...' : 'Save & Issue Prescription'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePrescription;

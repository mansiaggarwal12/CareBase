import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorsAPI } from '../../api/doctors';
import SearchBar from '../../components/common/SearchBar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/common/Avatar';
import useDebounce from '../../hooks/useDebounce';

const SPECIALIZATIONS = [
  'All',
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'General Medicine',
  'Psychiatry',
  'Ophthalmology',
];

const BrowseDoctors = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');
  const debouncedSearch = useDebounce(search, 300);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedSpecialization && selectedSpecialization !== 'All') {
        params.specialization = selectedSpecialization;
      }
      const res = await doctorsAPI.getAll(params);
      const d = res.data;
      setDoctors(d.data || d || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors list');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedSpecialization]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-slate-100">Browse Certified Doctors</h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Find top specialists, review their consultation fees, and schedule an appointment.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm">
        <SearchBar
          onSearch={setSearch}
          placeholder="Search by doctor name or specialization..."
          className="flex-1 max-w-md"
        />

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
          <label className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase whitespace-nowrap">
            Specialty:
          </label>
          <select
            value={selectedSpecialization}
            onChange={(e) => setSelectedSpecialization(e.target.value)}
            className="input-field text-sm py-1.5 px-3 bg-gray-50 dark:bg-slate-800/60"
          >
            {SPECIALIZATIONS.map((spec) => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingSpinner />
      ) : doctors.length === 0 ? (
        <EmptyState
          message="No doctors match your search criteria."
          action={
            <button
              onClick={() => {
                setSearch('');
                setSelectedSpecialization('All');
              }}
              className="btn-secondary text-xs"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => {
            const name = doc.userId?.name || doc.name || 'Dr. Specialist';
            const email = doc.userId?.email || '';
            const phone = doc.userId?.phone || '';
            const spec = doc.specialization || 'General Physician';
            const fee = doc.consultationFee ?? 0;
            const exp = doc.experience ?? 0;

            return (
              <div
                key={doc._id}
                className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-6 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start space-x-4 mb-4">
                    <Avatar name={name} size="lg" src={doc.userId?.profileImage} />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-gray-800 dark:text-slate-100 truncate">{name}</h3>
                      <p className="text-xs font-semibold text-primary-600">{spec}</p>
                      <p className="text-xs text-gray-400 dark:text-slate-500 mt-0.5 truncate">
                        {doc.qualification || 'Certified Practitioner'}
                      </p>
                    </div>
                  </div>

                  {doc.biography && (
                    <p className="text-xs text-gray-600 dark:text-slate-300 mb-4 line-clamp-2">{doc.biography}</p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-slate-300 bg-gray-50 dark:bg-slate-800/60 p-3 rounded-lg mb-4">
                    <div>
                      <span className="text-gray-400 dark:text-slate-500 block font-medium">EXPERIENCE</span>
                      <span className="font-semibold text-gray-800 dark:text-slate-100">{exp} years</span>
                    </div>
                    <div>
                      <span className="text-gray-400 dark:text-slate-500 block font-medium">FEE</span>
                      <span className="font-semibold text-green-700 dark:text-green-300">${fee}</span>
                    </div>
                  </div>

                  {doc.availability && doc.availability.length > 0 && (
                    <div className="mb-4">
                      <span className="text-xs font-medium text-gray-400 dark:text-slate-500 block mb-1.5">
                        AVAILABLE DAYS
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {doc.availability.map((av, idx) => (
                          <span
                            key={idx}
                            className="bg-teal-50 text-teal-700 text-xs px-2 py-0.5 rounded font-medium"
                          >
                            {av.day}: {av.startTime}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => navigate(`/patient/book/${doc._id}`)}
                  className="w-full btn-primary py-2 text-sm flex items-center justify-center space-x-2 mt-2"
                >
                  <span>📅</span>
                  <span>Book Appointment</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BrowseDoctors;

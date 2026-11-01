import { useState, useCallback } from 'react';
import api from '../services/api';

/**
 * useFetch — custom hook for API calls
 * Demonstrates: custom hooks, useState, useCallback, async/await
 */
function useFetch(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(
    async (params = {}) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(endpoint, { params });
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
    },
    [endpoint]
  );

  return { data, loading, error, fetchData };
}

export default useFetch;

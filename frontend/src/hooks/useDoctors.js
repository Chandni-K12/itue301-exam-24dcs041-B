import { useEffect, useState } from 'react';
import { apiRequest } from '../api.js';

export default function useDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await apiRequest('/doctors', { signal: controller.signal });
        if (!controller.signal.aborted) setDoctors(data);
      } catch {
        if (!controller.signal.aborted) setError('Unable to load doctors. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  return { doctors, setDoctors, loading, error };
}

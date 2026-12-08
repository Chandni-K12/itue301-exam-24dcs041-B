import { useState } from 'react';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import useDoctors from '../hooks/useDoctors.js';
import { formatFee } from '../utils/appointment.js';

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const { doctors, setDoctors, loading, error } = useDoctors();
  const [pending, setPending] = useState('');
  const [feedback, setFeedback] = useState(null);

  async function changeAvailability(doctorId) {
    setPending(doctorId);
    setFeedback(null);

    try {
      const updated = await apiRequest(`/doctors/${doctorId}`, { method: 'PATCH', token });
      setDoctors((current) => current.map((doctor) => doctor._id === updated._id ? updated : doctor));
      setFeedback({ message: `${updated.name} is now ${updated.isAvailable ? 'available' : 'unavailable'}.` });
    } catch (error) {
      if (error.status === 401) logout();
      else setFeedback({ error: true, message: 'Unable to change availability. Please try again.' });
    } finally {
      setPending('');
    }
  }

  return (
    <main className="page-shell">
      <header className="page-heading page-banner">
        <h1>Doctor Panel</h1>
        <p>Manage the doctor availability shown to patients.</p>
      </header>
      <section className="surface doctor-tools" aria-labelledby="availability-title">
        <h2 id="availability-title">Doctor availability</h2>
        {loading && <p className="feedback" role="status">Loading doctors…</p>}
        {error && <p className="feedback feedback-error" role="alert">{error}</p>}
        {feedback && (
          <p className={`feedback ${feedback.error ? 'feedback-error' : 'feedback-success'}`} role={feedback.error ? 'alert' : 'status'}>
            {feedback.message}
          </p>
        )}
        {!loading && !error && doctors.length === 0 && <p>No doctors are listed yet.</p>}
        {doctors.length > 0 && (
          <ul className="doctor-list">
            {doctors.map((doctor) => (
              <li key={doctor._id}>
                <div>
                  <strong>{doctor.name}</strong>
                  <p>{doctor.specialization} · {formatFee(doctor.consultationFee)}</p>
                </div>
                <span className={`badge ${doctor.isAvailable ? 'badge-green' : 'badge-grey'}`}>
                  {doctor.isAvailable ? 'Available' : 'Unavailable'}
                </span>
                <button
                  className="button button-secondary"
                  type="button"
                  disabled={Boolean(pending)}
                  onClick={() => changeAvailability(doctor._id)}
                >
                  {pending === doctor._id ? 'Saving…' : doctor.isAvailable ? 'Mark unavailable' : 'Mark available'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="surface empty-state doctor-status-placeholder" aria-labelledby="status-updates-title">
        <h2 id="status-updates-title">Appointment status updates</h2>
        <p>Patient visit updates will appear here.</p>
      </section>
    </main>
  );
}

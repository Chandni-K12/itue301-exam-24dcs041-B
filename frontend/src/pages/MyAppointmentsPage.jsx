import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';

const statusOptions = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

export default function MyAppointmentsPage() {
  const { role, token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [visitType, setVisitType] = useState('All');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadAppointments() {
      try {
        const data = await apiRequest('/appointments/my', { token, signal: controller.signal });
        if (!controller.signal.aborted) setAppointments(data);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.status === 401) logout();
        else setError('Unable to load your appointments. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadAppointments();
    return () => controller.abort();
  }, [token, logout]);

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find((entry) => entry.appointmentNo === appointmentNo);
    if (!appointment || cancelling) return;
    setCancelling(true);
    setCancelError('');

    try {
      const updated = await apiRequest(`/appointments/${appointment._id}/cancel`, { method: 'PATCH', token });
      setAppointments((current) => current.map((entry) => entry._id === updated._id ? updated : entry));
    } catch (error) {
      if (error.status === 401) logout();
      else setCancelError(error.status ? error.message : 'Unable to cancel this appointment. Please try again.');
    } finally {
      setCancelling(false);
    }
  }

  const visibleAppointments = appointments.filter((appointment) =>
    (status === 'All' || appointment.status === status)
    && (visitType === 'All' || appointment.visitType === visitType));

  return (
    <main className="page-shell">
      <header className="page-heading page-heading-with-action page-banner">
        <div>
          <h1>My Appointments</h1>
          <p>View your clinic visits and their current status.</p>
        </div>
        {role === 'patient' && <Link className="button button-primary" to="/book">Book Appointment</Link>}
      </header>
      {loading && <p className="surface empty-state" role="status">Loading appointments…</p>}
      {error && <p className="surface empty-state" role="alert">{error}</p>}
      {!loading && !error && (
        <>
          <div className="surface appointment-filters">
            <div className="filter-count" aria-live="polite">
              <strong>{visibleAppointments.length}</strong> {visibleAppointments.length === 1 ? 'appointment' : 'appointments'}
            </div>
            <label className="field">
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="All">All</option>
                {statusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label className="field">
              Visit type
              <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
                <option value="All">All</option>
                <option value="in-person">In person</option>
                <option value="video">Video</option>
              </select>
            </label>
            <button
              className="button button-secondary"
              type="button"
              disabled={status === 'All' && visitType === 'All'}
              onClick={() => { setStatus('All'); setVisitType('All'); }}
            >
              Clear filters
            </button>
          </div>
          {cancelError && <p className="feedback feedback-error" role="alert">{cancelError}</p>}
          {visibleAppointments.length > 0 ? (
            <div className="appointment-grid">
              {visibleAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointmentNo={appointment.appointmentNo}
                  doctorName={appointment.doctorId?.name ?? 'Doctor unavailable'}
                  date={appointment.date}
                  timeSlot={appointment.timeSlot}
                  visitType={appointment.visitType}
                  status={appointment.status}
                  fee={appointment.fee}
                  onCancel={cancelAppointment}
                  cancelDisabled={cancelling}
                />
              ))}
            </div>
          ) : (
            <p className="surface empty-state">
              {appointments.length ? 'No appointments match these filters.' : 'You don’t have any appointments yet.'}
            </p>
          )}
        </>
      )}
    </main>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { formatFee, timeSlots } from '../utils/appointment.js';

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorError, setDoctorError] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [appointmentNo, setAppointmentNo] = useState('');
  const doctor = doctors.find((entry) => entry._id === doctorId);
  const payableFee = doctor
    ? (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee)
    : null;

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDoctors() {
      try {
        const data = await apiRequest('/doctors', { signal: controller.signal });
        if (!controller.signal.aborted) setDoctors(data);
      } catch {
        if (!controller.signal.aborted) setDoctorError('Unable to load doctors. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDoctors();
    return () => controller.abort();
  }, []);

  async function bookAppointment(event) {
    event.preventDefault();
    setBookingError('');
    setAppointmentNo('');
    setSubmitting(true);

    try {
      const appointment = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType },
      });
      setAppointmentNo(appointment.appointmentNo);
    } catch (error) {
      if (error.status === 401) logout();
      else setBookingError(error.status ? error.message : 'Unable to book an appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Book Appointment</h1>
        <p>Choose a doctor and a morning consultation slot.</p>
      </header>
      <form className="surface booking-form" onSubmit={bookAppointment}>
        {loading && <p className="feedback" role="status">Loading doctors…</p>}
        {doctorError && <p className="feedback feedback-error" role="alert">{doctorError}</p>}
        <div className="form-grid">
          <label className="field field-wide">
            Doctor
            <select required disabled={loading || submitting} value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
              <option value="">Select a doctor</option>
              {doctors.map((entry) => (
                <option key={entry._id} value={entry._id} disabled={!entry.isAvailable}>
                  {entry.name} · {entry.specialization}{entry.isAvailable ? '' : ' · Unavailable'}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Date
            <input required disabled={submitting} type="date" min={localToday} value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="field">
            Time slot
            <select required disabled={submitting} value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
              <option value="">Select a time</option>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
          <label className="field field-wide">
            Visit type
            <select disabled={submitting} value={visitType} onChange={(event) => setVisitType(event.target.value)}>
              <option value="in-person">In person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>
        <div className="booking-summary">
          <p aria-live="polite">
            Payable fee: <strong>{payableFee === null ? '—' : formatFee(payableFee)}</strong>
          </p>
          <button className="button button-primary" type="submit" disabled={!doctor?.isAvailable || submitting}>
            {submitting ? 'Booking…' : 'Book Appointment'}
          </button>
        </div>
        {bookingError && <p className="feedback feedback-error" role="alert">{bookingError}</p>}
        {appointmentNo && (
          <p className="feedback feedback-success" role="status">
            Appointment booked. Confirmation number <strong>{appointmentNo}</strong>.{' '}
            <Link to="/my-appointments">View appointments</Link>
          </p>
        )}
      </form>
    </main>
  );
}

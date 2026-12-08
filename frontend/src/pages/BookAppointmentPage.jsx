import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import useDoctors from '../hooks/useDoctors.js';
import { formatFee, timeSlots } from '../utils/appointment.js';

const visitOptions = [
  { value: 'in-person', label: 'In person', detail: 'At the clinic' },
  { value: 'video', label: 'Video', detail: '20% off the clinic fee' },
];

const summaryDate = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const { doctors, loading, error: doctorError } = useDoctors();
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
      <header className="page-heading page-banner">
        <h1>Book Appointment</h1>
        <p>Choose a doctor and a morning consultation slot.</p>
      </header>
      <form className="booking-form" onSubmit={bookAppointment}>
        <section className="surface booking-details" aria-labelledby="booking-details">
          <h2 id="booking-details">Visit details</h2>
          {loading && <p className="feedback" role="status">Loading doctors…</p>}
          {doctorError && <p className="feedback feedback-error" role="alert">{doctorError}</p>}
          <div className="form-grid">
            <label className="field">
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
              <input required disabled={submitting} type="date" min={localToday} max="9999-12-31" value={date} onChange={(event) => setDate(event.target.value)} />
            </label>
            <fieldset className="field-wide option-field" disabled={submitting}>
              <legend>Time slot</legend>
              <div className="slot-grid">
                {timeSlots.map((slot) => (
                  <label className="radio-option" key={slot}>
                    <input required type="radio" name="timeSlot" value={slot} checked={timeSlot === slot} onChange={(event) => setTimeSlot(event.target.value)} />
                    <span>{slot}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="field-wide option-field" disabled={submitting}>
              <legend>Visit type</legend>
              <div className="visit-grid">
                {visitOptions.map(({ value, label, detail }) => (
                  <label className="radio-option visit-option" key={value}>
                    <input type="radio" name="visitType" value={value} checked={visitType === value} onChange={(event) => setVisitType(event.target.value)} />
                    <span><strong>{label}</strong><small>{detail}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </section>
        <aside className="surface booking-summary" aria-labelledby="booking-summary">
          <h2 id="booking-summary">Visit summary</h2>
          <dl className="summary-details">
            <div><dt>Doctor</dt><dd>{doctor?.name ?? 'Select a doctor'}</dd></div>
            <div><dt>Date</dt><dd>{date ? summaryDate.format(new Date(date)) : 'Select a date'}</dd></div>
            <div><dt>Time</dt><dd>{timeSlot || 'Select a time'}</dd></div>
            <div><dt>Visit type</dt><dd>{visitType === 'video' ? 'Video' : 'In person'}</dd></div>
          </dl>
          <p className="summary-fee" aria-live="polite">
            Payable fee: <strong>{payableFee === null ? '—' : formatFee(payableFee)}</strong>
          </p>
          <button className="button button-primary" type="submit" disabled={!doctor?.isAvailable || !date || !timeSlot || submitting}>
            {submitting ? 'Booking…' : 'Book Appointment'}
          </button>
          {bookingError && <p className="feedback feedback-error" role="alert">{bookingError}</p>}
          {appointmentNo && (
            <p className="feedback feedback-success" role="status">
              Appointment booked. Confirmation number <strong>{appointmentNo}</strong>.{' '}
              <Link to="/my-appointments">View appointments</Link>
            </p>
          )}
        </aside>
      </form>
    </main>
  );
}

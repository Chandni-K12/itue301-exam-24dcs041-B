import { useState } from 'react';
import { demoDoctors } from '../demo/clinicData.js';
import { formatFee, timeSlots } from '../utils/appointment.js';

export default function BookAppointmentPage() {
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const doctor = demoDoctors.find((entry) => entry._id === doctorId);
  const payableFee = doctor
    ? Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1))
    : null;

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);

  return (
    <main className="page-shell">
      <header className="page-heading">
        <h1>Book Appointment</h1>
        <p>Choose a doctor and a morning consultation slot.</p>
      </header>
      <form className="surface booking-form" onSubmit={(event) => event.preventDefault()}>
        <div className="form-grid">
          <label className="field field-wide">
            Doctor
            <select required value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
              <option value="">Select a doctor</option>
              {demoDoctors.map((entry) => (
                <option key={entry._id} value={entry._id} disabled={!entry.isAvailable}>
                  {entry.name} · {entry.specialization}{entry.isAvailable ? '' : ' · Unavailable'}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Date
            <input required type="date" min={localToday} value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="field">
            Time slot
            <select required value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)}>
              <option value="">Select a time</option>
              {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
          <label className="field field-wide">
            Visit type
            <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
              <option value="in-person">In person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>
        <div className="booking-summary">
          <p aria-live="polite">
            Payable fee: <strong>{payableFee === null ? '—' : formatFee(payableFee)}</strong>
          </p>
          <button className="button button-primary" type="submit" disabled>Book Appointment</button>
        </div>
        <p className="form-note">Demo preview. Booking opens when the clinic API is connected.</p>
      </form>
    </main>
  );
}

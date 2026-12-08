import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { demoAppointments } from '../demo/clinicData.js';

export default function MyAppointmentsPage() {
  const { role } = useAuth();
  const [appointments, setAppointments] = useState(role === 'patient' ? demoAppointments : []);

  function cancelAppointment(appointmentNo) {
    setAppointments((current) => current.map((appointment) => {
      if (appointment.appointmentNo !== appointmentNo || appointment.status !== 'booked') {
        return appointment;
      }
      return { ...appointment, status: 'cancelled' };
    }));
  }

  return (
    <main className="page-shell">
      <header className="page-heading page-heading-with-action">
        <div>
          <h1>My Appointments</h1>
          <p>{role === 'patient' ? 'Demo appointments for the patient preview.' : 'View your clinic visits.'}</p>
        </div>
        {role === 'patient' && <Link className="button button-primary" to="/book">Book Appointment</Link>}
      </header>
      {appointments.length > 0 ? (
        <div className="appointment-grid">
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment.appointmentNo} {...appointment} onCancel={cancelAppointment} />
          ))}
        </div>
      ) : (
        <p className="surface empty-state">You don’t have any appointments yet.</p>
      )}
    </main>
  );
}

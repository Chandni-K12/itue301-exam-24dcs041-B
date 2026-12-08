import { formatFee } from '../utils/appointment.js';

const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
};

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelDisabled = false,
}) {
  return (
    <article className="surface appointment-card" data-status={status}>
      <header className="appointment-header">
        <div>
          <p className="appointment-number">{appointmentNo}</p>
          <h2>{doctorName}</h2>
        </div>
        <span className={`badge badge-${statusColors[status]}`}>{status}</span>
      </header>
      <dl className="appointment-details">
        <div>
          <dt>Date</dt>
          <dd>{dateFormatter.format(new Date(date))}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType === 'video' ? <span className="video-tag">VIDEO</span> : 'In person'}
          </dd>
        </div>
        <div>
          <dt>Fee</dt>
          <dd>{formatFee(fee)}</dd>
        </div>
      </dl>
      {status === 'booked' && (
        <footer className="appointment-footer">
          <button
            type="button"
            className="button button-cancel"
            disabled={cancelDisabled}
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </footer>
      )}
    </article>
  );
}

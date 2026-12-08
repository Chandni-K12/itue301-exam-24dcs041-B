const { randomBytes } = require('node:crypto');
const { Router } = require('express');
const appointmentEvents = require('../events/appointmentEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const HttpError = require('../utils/HttpError');
const { visitProgression, slotTakenMessage } = require('../utils/appointments');

const router = Router();
const doctorFields = 'name specialization';

router.post('/', authGuard, authorize('patient'), validateAppointment, async (request, response) => {
  const { doctorId, date, timeSlot, visitType } = request.booking;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor?.isAvailable) throw new HttpError(400, 'This doctor is unavailable.');

  const existing = await Appointment.exists({ doctorId, date, timeSlot, status: { $in: visitProgression } });
  if (existing) throw new HttpError(409, slotTakenMessage);

  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const appointment = await Appointment.create({
    appointmentNo: `MS${Date.now()}${randomBytes(4).toString('hex').toUpperCase()}`,
    patientId: request.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  });

  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
  });

  response.status(201).json({ success: true, data: appointment });
});

router.get('/my', authGuard, authorize('patient'), async (request, response) => {
  const appointments = await Appointment.find({ patientId: request.user.id })
    .sort({ date: -1 })
    .populate('doctorId', doctorFields);

  response.json({ success: true, data: appointments });
});

router.patch('/:id/cancel', authGuard, async (request, response) => {
  const appointment = await Appointment.findById(request.params.id);
  if (!appointment) throw new HttpError(404, 'Appointment not found.');
  if (!appointment.patientId.equals(request.user.id)) {
    throw new HttpError(403, 'You can only cancel your own appointment.');
  }

  const cancelled = await Appointment.findOneAndUpdate(
    { _id: appointment.id, patientId: request.user.id, status: 'booked' },
    { status: 'cancelled' },
    { returnDocument: 'after', runValidators: true },
  ).populate('doctorId', doctorFields);

  if (!cancelled) throw new HttpError(400, 'Only booked appointments can be cancelled.');
  response.json({ success: true, data: cancelled });
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (request, response) => {
  const { status } = request.body ?? {};
  const appointment = await Appointment.findById(request.params.id);
  if (!appointment) throw new HttpError(404, 'Appointment not found.');

  const index = visitProgression.indexOf(appointment.status);
  const nextStatus = index < 0 ? undefined : visitProgression[index + 1];
  if (!nextStatus || status !== nextStatus) {
    throw new HttpError(400, 'Appointment status must move forward by exactly one step.');
  }

  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment.id, status: appointment.status },
    { status },
    { returnDocument: 'after', runValidators: true },
  ).populate('doctorId', doctorFields);

  if (!updated) throw new HttpError(400, 'Appointment status changed. Reload before trying again.');
  response.json({ success: true, data: updated });
});

module.exports = router;

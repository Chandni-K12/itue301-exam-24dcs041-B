const { model, Schema } = require('mongoose');
const { timeSlots, visitTypes, statuses } = require('../utils/appointments');

const appointmentSchema = new Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: timeSlots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, min: 0 },
  status: { type: String, enum: statuses, default: 'booked' },
}, { timestamps: true, collection: 'Appointment' });

module.exports = model('Appointment', appointmentSchema);

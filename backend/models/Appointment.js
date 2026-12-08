const { model, Schema } = require('mongoose');
const { timeSlots, visitTypes, visitProgression, statuses } = require('../utils/appointments');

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

appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    name: 'unique_occupied_doctor_slot',
    unique: true,
    partialFilterExpression: { status: { $in: visitProgression } },
  },
);
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = model('Appointment', appointmentSchema);

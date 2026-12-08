const { isObjectIdOrHexString } = require('mongoose');
const HttpError = require('../utils/HttpError');
const { timeSlots, visitTypes } = require('../utils/appointments');

module.exports = function validateAppointment(request, _response, next) {
  const { doctorId, date, timeSlot, visitType } = request.body ?? {};
  if (!isObjectIdOrHexString(doctorId)) {
    return next(new HttpError(400, 'Choose a valid doctor.'));
  }

  const isDateString = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const bookingDate = isDateString ? new Date(`${date}T00:00:00.000Z`) : null;
  if (!bookingDate || Number.isNaN(bookingDate.getTime()) || bookingDate.toISOString().slice(0, 10) !== date) {
    return next(new HttpError(400, 'Enter a valid appointment date in YYYY-MM-DD format.'));
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (bookingDate < today) {
    return next(new HttpError(400, 'Appointment date cannot be in the past.'));
  }
  if (!timeSlots.includes(timeSlot)) {
    return next(new HttpError(400, 'Choose one of the allowed appointment time slots.'));
  }
  if (!visitTypes.includes(visitType)) {
    return next(new HttpError(400, 'Visit type must be in-person or video.'));
  }

  request.booking = { doctorId, date: bookingDate, timeSlot, visitType };
  return next();
};

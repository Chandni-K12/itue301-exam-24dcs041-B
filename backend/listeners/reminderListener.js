const { setTimeout: delay } = require('node:timers/promises');
const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (appointment) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = appointment;
    const visit = `${appointmentNo} · ${doctorName} · ${date.toISOString().slice(0, 10)} ${timeSlot}`;
    console.log(`[REMINDER] start ${new Date().toISOString()} ${visit}`);
    await delay(2_000);
    console.log(`[REMINDER] done ${new Date().toISOString()} ${visit}`);
  } catch (error) {
    console.error(`[REMINDER] error ${new Date().toISOString()} ${appointment?.appointmentNo ?? 'unknown'}: ${error.message}`);
  }
});

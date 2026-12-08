const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const visitTypes = ['in-person', 'video'];
const visitProgression = ['booked', 'checked-in', 'in-consultation', 'completed'];
const statuses = [...visitProgression, 'cancelled'];
const slotTakenMessage = 'That appointment slot is already taken.';

module.exports = { timeSlots, visitTypes, visitProgression, statuses, slotTakenMessage };

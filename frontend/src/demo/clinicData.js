export const demoDoctors = [
  { _id: 'ananya-shah', name: 'Dr. Ananya Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
  { _id: 'rohan-mehta', name: 'Dr. Rohan Mehta', specialization: 'Dermatology', consultationFee: 750, isAvailable: true },
  { _id: 'neha-patel', name: 'Dr. Neha Patel', specialization: 'Orthopaedics', consultationFee: 900, isAvailable: false },
];

export const demoAppointments = [
  {
    appointmentNo: 'MS-DEMO-001', doctorName: 'Dr. Ananya Shah', date: '2026-12-10', timeSlot: '09:00',
    visitType: 'video', status: 'booked', fee: 400,
  },
  {
    appointmentNo: 'MS-DEMO-002', doctorName: 'Dr. Rohan Mehta', date: '2026-12-08', timeSlot: '10:30',
    visitType: 'in-person', status: 'checked-in', fee: 750,
  },
  {
    appointmentNo: 'MS-DEMO-003', doctorName: 'Dr. Neha Patel', date: '2026-12-05', timeSlot: '11:30',
    visitType: 'in-person', status: 'completed', fee: 900,
  },
];

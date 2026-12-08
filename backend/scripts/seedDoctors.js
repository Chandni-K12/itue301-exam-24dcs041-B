const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

// Fixed IDs let the seed be retried while preserving existing doctor records.
const doctors = [
  {
    _id: '6a0000000000000000000001',
    name: 'Dr. Ananya Shah',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: '6a0000000000000000000002',
    name: 'Dr. Rohan Mehta',
    specialization: 'Dermatology',
    consultationFee: 750,
    isAvailable: true,
  },
  {
    _id: '6a0000000000000000000003',
    name: 'Dr. Neha Patel',
    specialization: 'Orthopaedics',
    consultationFee: 900,
    isAvailable: false,
  },
];

async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    throw new Error('Set MONGO_URI in backend/.env before seeding doctors.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  let inserted = 0;

  for (const { _id, ...profile } of doctors) {
    const result = await Doctor.updateOne(
      { _id },
      { $setOnInsert: profile },
      { upsert: true, runValidators: true },
    );
    inserted += result.upsertedCount;
  }

  console.log(`Doctor seed complete. Added ${inserted}, already present ${doctors.length - inserted}.`);
}

seedDoctors()
  .catch((error) => {
    console.error(`Doctor seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());

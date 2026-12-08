const { existsSync } = require('node:fs');
const { join } = require('node:path');
const mongoose = require('mongoose');
const app = require('./app');
const User = require('./models/User');
const Appointment = require('./models/Appointment');
require('./listeners/reminderListener');

const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

async function start() {
  const { MONGO_URI, JWT_SECRET, PORT = '5000' } = process.env;
  if (!MONGO_URI || !JWT_SECRET) {
    throw new Error('Set MONGO_URI and JWT_SECRET in backend/.env before starting the API.');
  }

  await mongoose.connect(MONGO_URI);
  await Promise.all([User.init(), Appointment.init()]);
  const server = app.listen(Number(PORT), () => {
    console.log(`MediSlot API listening on port ${server.address().port}`);
  });
}

start().catch(async (error) => {
  console.error(`API startup failed: ${error.message}`);
  await mongoose.disconnect();
  process.exitCode = 1;
});

const { Router } = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const Doctor = require('../models/Doctor');
const HttpError = require('../utils/HttpError');

const router = Router();

router.get('/', async (_request, response) => {
  const doctors = await Doctor.find().select('name specialization consultationFee isAvailable').sort({ name: 1 }).lean();
  response.json({ success: true, data: doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (request, response) => {
  const doctor = await Doctor.findByIdAndUpdate(
    request.params.id,
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }],
    { returnDocument: 'after', updatePipeline: true },
  ).select('name specialization consultationFee isAvailable');

  if (!doctor) throw new HttpError(404, 'Doctor not found.');
  response.json({ success: true, data: doctor });
});

module.exports = router;

const { Router } = require('express');
const NodeCache = require('node-cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const Doctor = require('../models/Doctor');
const HttpError = require('../utils/HttpError');

const router = Router();
const cache = new NodeCache({ stdTTL: 60 });
const doctorsCacheKey = 'doctors:all';
const doctorFields = 'name specialization consultationFee isAvailable';
let availabilityVersion = 0;

router.get('/', async (_request, response) => {
  const cachedDoctors = cache.get(doctorsCacheKey);
  if (cachedDoctors !== undefined) {
    return response.set('X-Cache', 'HIT').json({ success: true, data: cachedDoctors });
  }

  const queryVersion = availabilityVersion;
  const doctors = await Doctor.find().select(doctorFields).sort({ name: 1 }).lean();
  // A read started before an availability change must not repopulate the cache.
  if (queryVersion === availabilityVersion) cache.set(doctorsCacheKey, doctors);
  response.set('X-Cache', 'MISS');
  response.json({ success: true, data: doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (request, response) => {
  const doctor = await Doctor.findByIdAndUpdate(
    request.params.id,
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }],
    { returnDocument: 'after', updatePipeline: true },
  ).select(doctorFields);

  if (!doctor) throw new HttpError(404, 'Doctor not found.');
  availabilityVersion += 1;
  cache.del(doctorsCacheKey);
  response.json({ success: true, data: doctor });
});

module.exports = router;

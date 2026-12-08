const mongoose = require('mongoose');
const {
  ALLOWED_TIME_SLOTS,
  VISIT_TYPES,
  normalizeDateToUTC,
  getTodayMidnightUTC,
} = require('../utils/constants');

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    errors.push('doctorId must be a valid MongoDB ObjectId');
  }

  const normalizedDate = normalizeDateToUTC(date);
  if (!normalizedDate) {
    errors.push('date must be a valid date (e.g. YYYY-MM-DD)');
  } else if (normalizedDate < getTodayMidnightUTC()) {
    errors.push('date cannot be in the past');
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    errors.push(
      `timeSlot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}`
    );
  }

  const resolvedVisitType = visitType === undefined ? 'in-person' : visitType;
  if (!VISIT_TYPES.includes(resolvedVisitType)) {
    errors.push(`visitType must be one of: ${VISIT_TYPES.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
      errors,
    });
  }

  req.normalizedDate = normalizedDate;
  req.normalizedVisitType = resolvedVisitType;
  return next();
}

module.exports = validateAppointment;

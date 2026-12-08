const express = require('express');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_FLOW, calculateFee } = require('../utils/constants');

const router = express.Router();

// POST /api/v1/appointments (Patient only)
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, timeSlot } = req.body;
      const date = req.normalizedDate;
      const visitType = req.normalizedVisitType;

      // (a) Verify doctor exists and is available
      const doctor = await Doctor.findById(doctorId);
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Selected doctor does not exist or is currently unavailable',
        });
      }

      // (b) Check for double-booked non-cancelled slot
      const existingClash = await Appointment.findOne({
        doctorId,
        date,
        timeSlot,
        status: { $ne: 'cancelled' },
      });

      if (existingClash) {
        return res.status(409).json({
          success: false,
          message:
            'This time slot is already booked for the selected doctor. Please choose another slot.',
        });
      }

      // (c) Compute fee strictly on the server (ignore any fee sent by the client)
      const fee = calculateFee(doctor.consultationFee, visitType);

      // (d) Generate unique appointmentNo
      const randomDigits = Math.floor(100 + Math.random() * 900);
      const appointmentNo = `MS${Date.now()}${randomDigits}`;

      // (e) Save appointment and return 201 immediately
      const appointment = await Appointment.create({
        appointmentNo,
        patientId: req.user.id,
        doctorId: doctor._id,
        date,
        timeSlot,
        visitType,
        fee,
        status: 'booked',
      });

      await appointment.populate('doctorId', 'name specialization');

      // Trigger non-blocking SMS reminder in the background
      appointmentEvents.emit('appointment-booked', {
        appointmentNo: appointment.appointmentNo,
        doctorName: doctor.name,
        date: appointment.date,
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        data: appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/appointments/my (Patient only)
router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/cancel (Owner only)
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'. Only 'booked' appointments can be cancelled.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/appointments/:id/status (Doctor only, forward-only state machine)
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  async (req, res, next) => {
    try {
      const { status: nextStatus } = req.body || {};

      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: 'Target status is required',
        });
      }

      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found',
        });
      }

      const currentIndex = STATUS_FLOW.indexOf(appointment.status);
      const nextIndex = STATUS_FLOW.indexOf(nextStatus);

      if (currentIndex === -1) {
        return res.status(400).json({
          success: false,
          message: `Cannot change status of a '${appointment.status}' appointment`,
        });
      }

      if (nextIndex === -1 || nextIndex !== currentIndex + 1) {
        const expectedNext = STATUS_FLOW[currentIndex + 1];
        return res.status(400).json({
          success: false,
          message: expectedNext
            ? `Invalid status transition from '${appointment.status}' to '${nextStatus}'. Next allowed status is '${expectedNext}'.`
            : `Appointment is already '${appointment.status}' and cannot be moved further.`,
        });
      }

      appointment.status = nextStatus;
      await appointment.save();
      await appointment.populate('doctorId', 'name specialization');

      return res.status(200).json({
        success: true,
        message: `Appointment status updated to '${nextStatus}'`,
        data: appointment,
      });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;

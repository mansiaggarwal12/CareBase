const express = require('express');
const { body } = require('express-validator');
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router
  .route('/')
  .get(protect, getAppointments)
  .post(
    protect,
    authorize('admin', 'doctor'),
    [
      body('patient').notEmpty().withMessage('Patient is required'),
      body('doctor').notEmpty().withMessage('Doctor is required'),
      body('date').isISO8601().withMessage('Valid appointment date is required'),
    ],
    createAppointment
  );

router
  .route('/:id')
  .get(protect, getAppointmentById)
  .put(protect, authorize('admin', 'doctor'), updateAppointment)
  .delete(protect, authorize('admin', 'doctor'), deleteAppointment);

module.exports = router;

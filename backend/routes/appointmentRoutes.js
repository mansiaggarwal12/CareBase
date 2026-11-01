const express = require('express');
const { body } = require('express-validator');
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router
  .route('/')
  .get(protect, getAppointments)
  .post(
    protect,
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
  .put(protect, updateAppointment)
  .delete(protect, deleteAppointment);

module.exports = router;

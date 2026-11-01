const express = require('express');
const { body } = require('express-validator');
const {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

const doctorValidation = [
  body('name').trim().notEmpty().withMessage('Doctor name is required'),
  body('specialization')
    .trim()
    .notEmpty()
    .withMessage('Specialization is required'),
  body('contact')
    .matches(/^\d{10}$/)
    .withMessage('Contact must be a 10-digit number'),
  body('email').isEmail().withMessage('Valid email is required'),
];

router
  .route('/')
  .get(protect, getDoctors)
  .post(protect, authorize('admin'), doctorValidation, createDoctor);

router
  .route('/:id')
  .get(protect, getDoctorById)
  .put(protect, authorize('admin'), doctorValidation, updateDoctor)
  .delete(protect, authorize('admin'), deleteDoctor);

module.exports = router;

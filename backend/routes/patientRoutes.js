const express = require('express');
const { body } = require('express-validator');
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

const patientValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('age')
    .isInt({ min: 0, max: 150 })
    .withMessage('Age must be a number between 0 and 150'),
  body('gender')
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Gender must be Male, Female, or Other'),
  body('contact')
    .matches(/^\d{10}$/)
    .withMessage('Contact must be a 10-digit number'),
];

router
  .route('/')
  .get(protect, getPatients)
  .post(protect, authorize('admin', 'doctor'), patientValidation, createPatient);

router
  .route('/:id')
  .get(protect, getPatientById)
  .put(protect, authorize('admin', 'doctor'), patientValidation, updatePatient)
  .delete(protect, authorize('admin'), deletePatient);

module.exports = router;

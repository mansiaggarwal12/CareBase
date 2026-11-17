import { body, query } from 'express-validator';

export const getPrescriptionsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be an integer between 1 and 100'),

  query('sort')
    .optional()
    .custom((val) => {
      const field = val.startsWith('-') ? val.slice(1) : val;
      const allowed = ['createdAt', 'updatedAt'];
      if (!allowed.includes(field)) {
        throw new Error('Invalid sort field');
      }
      return true;
    }),

  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort order'),
];

export const createPrescriptionValidator = [
  body('patientId')
    .notEmpty()
    .withMessage('Patient ID is required')
    .isMongoId()
    .withMessage('Invalid Patient ID format'),

  body('appointmentId')
    .optional()
    .isMongoId()
    .withMessage('Invalid Appointment ID format'),

  body('diagnosis')
    .trim()
    .notEmpty()
    .withMessage('Diagnosis is required')
    .isLength({ min: 2, max: 500 })
    .withMessage('Diagnosis must be between 2 and 500 characters'),

  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Instructions cannot exceed 1000 characters'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),

  body('medicines')
    .isArray({ min: 1 })
    .withMessage('Medicines must be a non-empty array with at least one item'),

  body('medicines.*.name')
    .trim()
    .notEmpty()
    .withMessage('Medicine name is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Medicine name must be between 1 and 100 characters'),

  body('medicines.*.dosage')
    .trim()
    .notEmpty()
    .withMessage('Medicine dosage is required'),

  body('medicines.*.frequency')
    .trim()
    .notEmpty()
    .withMessage('Medicine frequency is required'),

  body('medicines.*.duration')
    .trim()
    .notEmpty()
    .withMessage('Medicine duration is required'),
];

export const updatePrescriptionValidator = [
  body('diagnosis')
    .optional()
    .trim()
    .isLength({ min: 2, max: 500 })
    .withMessage('Diagnosis must be between 2 and 500 characters'),

  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Instructions cannot exceed 1000 characters'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),

  body('medicines')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Medicines must be a non-empty array with at least one item'),

  body('medicines.*.name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Medicine name cannot be empty')
    .isLength({ min: 1, max: 100 })
    .withMessage('Medicine name must be between 1 and 100 characters'),

  body('medicines.*.dosage')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Medicine dosage cannot be empty'),

  body('medicines.*.frequency')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Medicine frequency cannot be empty'),

  body('medicines.*.duration')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Medicine duration cannot be empty'),
];

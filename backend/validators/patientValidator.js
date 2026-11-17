import { body, query } from 'express-validator';

export const getPatientsValidator = [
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

  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search cannot exceed 100 characters'),
];

export const updatePatientValidator = [
  body('phone')
    .optional({ checkFalsy: true, nullable: true })
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),

  body('name')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('dateOfBirth')
    .optional({ checkFalsy: true, nullable: true })
    .isISO8601()
    .withMessage('Please provide a valid date of birth')
    .custom((value) => {
      if (value && new Date(value) > new Date()) {
        throw new Error('Date of birth cannot be in the future');
      }
      return true;
    }),

  body('gender')
    .optional({ checkFalsy: true, nullable: true })
    .isIn(['male', 'female', 'other'])
    .withMessage('Please provide a valid gender'),

  body('bloodGroup')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .toUpperCase()
    .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .withMessage('Please provide a valid blood group'),

  body('address')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ min: 5, max: 300 })
    .withMessage('Address must be between 5 and 300 characters'),

  body('medicalHistory')
    .optional({ checkFalsy: true, nullable: true })
    .isArray()
    .withMessage('Medical history must be an array'),

  body('medicalHistory.*')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ min: 2, max: 500 })
    .withMessage('Medical history entries must be between 2 and 500 characters'),
];

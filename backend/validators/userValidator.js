import { body, query } from 'express-validator';
export const updateUserValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
      body('role')
    .not()
    .exists()
    .withMessage('User role cannot be changed through this endpoint'),
    body('password')
  .not()
  .exists()
  .withMessage('Password cannot be updated through this endpoint'),
];


export const updateProfileValidator = [
  body('name')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('phone')
    .optional({ checkFalsy: true, nullable: true })
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),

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

  body('specialization')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Specialization must be between 2 and 100 characters'),

  body('qualification')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Qualification must be between 2 and 200 characters'),

  body('experience')
    .optional({ checkFalsy: true, nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Experience must be a non-negative number'),

  body('consultationFee')
    .optional({ checkFalsy: true, nullable: true })
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a non-negative number'),

  body('biography')
    .optional({ checkFalsy: true, nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Biography cannot exceed 1000 characters'),

  body('availability')
    .optional({ checkFalsy: true, nullable: true })
    .isArray()
    .withMessage('Availability must be an array'),

  body('availability.*.day')
    .optional()
    .isIn([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ])
    .withMessage('Please provide a valid availability day'),

  body('availability.*.startTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Start time must be in HH:MM format'),

  body('availability.*.endTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('End time must be in HH:MM format'),

  ];
export const getUsersValidator = [
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search cannot exceed 100 characters'),

  query('role')
    .optional({ values: 'falsy' })
    .isIn(['admin', 'doctor', 'patient'])
    .withMessage('Invalid user role filter'),

  query('sort')
    .optional()
    .custom((val) => {
      const field = val.startsWith('-') ? val.slice(1) : val;
      const allowed = ['name', 'email', 'role', 'createdAt', 'updatedAt'];
      if (!allowed.includes(field)) {
        throw new Error('Invalid sort field');
      }
      return true;
    }),

  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort order'),
      query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be an integer between 1 and 100'),
];

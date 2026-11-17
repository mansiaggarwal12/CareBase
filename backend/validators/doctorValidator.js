import { body, query } from 'express-validator';

export const getDoctorsValidator = [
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
      const allowed = ['specialization', 'experience', 'consultationFee', 'createdAt', 'updatedAt'];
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

export const createDoctorValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address'),

  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),

  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),

  body('specialization')
    .trim()
    .notEmpty()
    .withMessage('Specialization is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Specialization must be between 2 and 100 characters'),

  body('qualification')
    .trim()
    .notEmpty()
    .withMessage('Qualification is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Qualification must be between 2 and 200 characters'),

  body('experience')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Experience must be a non-negative number'),

  body('consultationFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a non-negative number'),

  body('biography')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Biography cannot exceed 1000 characters'),

  body('availability')
    .optional()
    .isArray()
    .withMessage('Availability must be an array'),

  body('availability.*.day')
    .optional()
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Please provide a valid availability day'),

  body('availability.*.startTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Start time must be in HH:MM format'),

  body('availability.*.endTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('End time must be in HH:MM format')
    .custom((endTime, { req, path }) => {
      // Find index from path, e.g. availability[0].endTime
      const match = path.match(/availability\[(\d+)\]/);
      if (match && req.body.availability) {
        const index = parseInt(match[1], 10);
        const startTime = req.body.availability[index]?.startTime;
        if (startTime && endTime <= startTime) {
          throw new Error('End time must be later than start time');
        }
      }
      return true;
    }),
];

export const updateDoctorValidator = [
  body('specialization')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Specialization must be between 2 and 100 characters'),

  body('qualification')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Qualification must be between 2 and 200 characters'),

  body('experience')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Experience must be a non-negative number'),

  body('consultationFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a non-negative number'),

  body('biography')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Biography cannot exceed 1000 characters'),

  body('availability')
    .optional()
    .isArray()
    .withMessage('Availability must be an array'),

  body('availability.*.day')
    .optional()
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Please provide a valid availability day'),

  body('availability.*.startTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Start time must be in HH:MM format'),

  body('availability.*.endTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('End time must be in HH:MM format')
    .custom((endTime, { req, path }) => {
      const match = path.match(/availability\[(\d+)\]/);
      if (match && req.body.availability) {
        const index = parseInt(match[1], 10);
        const startTime = req.body.availability[index]?.startTime;
        if (startTime && endTime <= startTime) {
          throw new Error('End time must be later than start time');
        }
      }
      return true;
    }),
];

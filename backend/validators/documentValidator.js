import { query } from 'express-validator';

export const getDocumentsValidator = [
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
    .isIn(['createdAt', 'updatedAt', 'fileName', 'documentType'])
    .withMessage('Invalid sort field'),

  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort order'),

  query('documentType')
    .optional()
    .isIn(['report', 'prescription', 'scan', 'other'])
    .withMessage('Invalid documentType filter value'),
];

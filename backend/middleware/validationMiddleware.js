import { validationResult } from 'express-validator';

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    const detailedMessage = errorList
      .map((e) => e.message)
      .filter(Boolean)
      .join(', ');

    return res.status(400).json({
      success: false,
      message: detailedMessage ? `Validation failed: ${detailedMessage}` : 'Validation failed',
      errors: errorList,
    });
  }
  next();
};

export default validate;

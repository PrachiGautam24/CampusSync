const { validationResult } = require('express-validator');

// Validation error handler
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => ({
      field: err.param,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: extractedErrors
    });
  }

  next();
};

// Custom validators
exports.isValidObjectId = (value) => {
  return /^[0-9a-fA-F]{24}$/.test(value);
};

exports.isValidDate = (value) => {
  const date = new Date(value);
  return date instanceof Date && !isNaN(date);
};

exports.isValidEmail = (value) => {
  return /^\S+@\S+\.\S+$/.test(value);
};

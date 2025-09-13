const { body, validationResult } = require('express-validator');
const userRepository = require('../repositories/userRepository');

const validateRegistration = [
  body('username')
    .isEmail()
    .withMessage('Must be a valid email address')
    .normalizeEmail()
    .custom(async (value) => {
      const user = userRepository.findUserByUsername(value);
      if (user) {
        return Promise.reject('E-mail already in use');
      }
    }),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/\d/)
    .withMessage('Password must contain a number')
    .matches(/[a-z]/)
    .withMessage('Password must contain a lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain an uppercase letter')
    .matches(/[^a-zA-Z\d]/)
    .withMessage('Password must contain a special character'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

module.exports = {
  validateRegistration,
};
const { body } = require('express-validator');

const submitEnquiryRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name too long'),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('phone').optional().trim().isMobilePhone().withMessage('Please provide a valid phone number'),
  body('courseInterest').trim().notEmpty().withMessage('Course interest is required').isLength({ max: 200 }).withMessage('Course interest is too long'),
  body('message').optional().trim().isLength({ max: 1000 }).withMessage('Message must be under 1000 characters'),
];

module.exports = { submitEnquiryRules };

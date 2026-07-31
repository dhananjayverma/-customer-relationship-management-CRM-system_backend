const jwt        = require('jsonwebtoken');
const Employee   = require('../models/Employee.model');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorised — no token provided' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorised — token is invalid or expired' });
  }

  const employee = await Employee.findById(decoded.id).select('-password');
  if (!employee) {
    return res.status(401).json({ success: false, message: 'Not authorised — employee not found' });
  }

  req.employee = employee;
  next();
});

module.exports = { protect };

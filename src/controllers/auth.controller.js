const Employee      = require('../models/Employee.model');
const generateToken = require('../utils/generateToken');
const asyncHandler  = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await Employee.findOne({ email });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists',
    });
  }

  const employee = await Employee.create({ name, email, password });
  const token = generateToken(employee._id);

  res.status(201).json({
    success: true,
    message: 'Employee registered successfully',
    data: {
      _id:   employee._id,
      name:  employee.name,
      email: employee.email,
      role:  employee.role,
      token,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const employee = await Employee.findOne({ email }).select('+password');

  if (!employee || !(await employee.matchPassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const token = generateToken(employee._id);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    data: {
      _id:   employee._id,
      name:  employee.name,
      email: employee.email,
      role:  employee.role,
      token,
    },
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.employee,
  });
});

module.exports = { register, login, getMe };

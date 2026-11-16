import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import { generateToken } from '../utils/generateToken.js';
import Doctor from '../models/Doctor.js';
// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const {
  name,
  email,
  password,
  phone,
  dateOfBirth,
  gender,
  bloodGroup,
  address,
} = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

const user = await User.create({
  name,
  email,
  password,
  role: 'patient',
  phone,
});
// Create patient profile
  try {
    await Patient.create({
      userId: user._id,
      dateOfBirth,
      gender,
      bloodGroup,
      address,
    });
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }
  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      token,
    },
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(401, 'Account is deactivated. Please contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id);

  const userData = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    profileImage: user.profileImage,
  };

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      ...userData,
      user: userData,
      token,
    },
  });
});

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  let profile = null;
  if (user.role === 'doctor') {
    profile = await Doctor.findOne({ userId: user._id });
  } else if (user.role === 'patient') {
    profile = await Patient.findOne({ userId: user._id });
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      profileImage: user.profileImage,
      isActive: user.isActive,
      profile,
    },
  });
});

// @desc    Logout user (stateless - client removes token)
// @route   POST /api/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

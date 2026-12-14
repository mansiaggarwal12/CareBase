import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import redisClient from '../config/redis.js';

// @desc    Get all users (admin only, paginate + search + filter by role)
// @route   GET /api/users
// @access  Private/Admin
export const getAllUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const skip = (page - 1) * limit;
  let { search, role, sort = 'createdAt', order = 'desc' } = req.query;

  if (typeof sort === 'string' && sort.startsWith('-')) {
    sort = sort.slice(1);
    order = 'desc';
  }

  if (role && !['admin', 'doctor', 'patient'].includes(role)) {
    throw new ApiError(400, 'Invalid user role filter');
  }
  const allowedSortFields = ['name', 'email', 'role', 'createdAt', 'updatedAt'];

  if (!allowedSortFields.includes(sort)) {
    throw new ApiError(400, 'Invalid sort field');
  }

if (!['asc', 'desc'].includes(order)) {
  throw new ApiError(400, 'Invalid sort order');
}
  const filter = {};
if (search) {
  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  filter.$or = [
    { name: { $regex: escapedSearch, $options: 'i' } },
    { email: { $regex: escapedSearch, $options: 'i' } },
  ];
}

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };

  const [users, total] = await Promise.all([
    User.find(filter).sort(sortObj).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get user by ID (admin)
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.json({
    success: true,
    data: user,
  });
});

// @desc    Update user (admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = asyncHandler(async (req, res) => {
const allowedFields = ['name', 'email', 'phone', 'isActive', 'profileImage'];  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  res.json({
    success: true,
    message: 'User updated successfully',
    data: user,
  });
});

// @desc    Delete user (admin - set isActive=false and delete associated appointments)
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Delete all appointments (past and current) associated with this user
  let deletedAppointmentsCount = 0;
  if (user.role === 'patient') {
    const patient = await Patient.findOne({ userId: user._id });
    if (patient) {
      const result = await Appointment.deleteMany({ patientId: patient._id });
      deletedAppointmentsCount = result.deletedCount || 0;
    }
  } else if (user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: user._id });
    if (doctor) {
      const result = await Appointment.deleteMany({ doctorId: doctor._id });
      deletedAppointmentsCount = result.deletedCount || 0;
    }
  }

  if (deletedAppointmentsCount > 0 && redisClient) {
    try {
      await redisClient.del('dashboard:stats');
    } catch (err) {
      // ignore cache errors
    }
  }

  res.json({
    success: true,
    message: 'User deactivated and associated appointments deleted successfully',
    data: user,
    deletedAppointmentsCount,
  });
});

// @desc    Toggle user active status (admin)
// @route   PATCH /api/users/:id/toggle-active
// @access  Private/Admin
export const toggleActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    data: user,
  });
});

// @desc    Update own profile (authenticated user)
// @route   PUT /api/users/me
// @access  Private
export const updateMyProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'profileImage'];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  // Handle password update
  if (req.body.password) {
    const user = await User.findById(req.user._id).select('+password');
    user.password = req.body.password;
    await user.save();
    // Remove password from updateData to avoid double update
  }

  const user = await User.findByIdAndUpdate(req.user._id, updateData, {
    new: true,
    runValidators: true,
  });

  // Update role-specific profile data
  if (req.user.role === 'doctor') {
    const doctorFields = ['specialization', 'qualification', 'experience', 'consultationFee', 'biography', 'availability'];
    const doctorUpdate = {};
    doctorFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctorUpdate[field] = req.body[field];
      }
    });
    if (Object.keys(doctorUpdate).length > 0) {
      await Doctor.findOneAndUpdate({ userId: req.user._id }, doctorUpdate, { runValidators: true });
    }
  } else if (req.user.role === 'patient') {
    const patientFields = ['dateOfBirth', 'gender', 'bloodGroup', 'address', 'medicalHistory'];
    const patientUpdate = {};
    patientFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        patientUpdate[field] = req.body[field];
      }
    });
    if (Object.keys(patientUpdate).length > 0) {
      await Patient.findOneAndUpdate({ userId: req.user._id }, patientUpdate, { runValidators: true });
    }
  }

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: user,
  });
});

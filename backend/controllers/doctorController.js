import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import redisClient from '../config/redis.js';

// @desc    Get all doctors (PUBLIC, paginate + search + Redis cache)
// @route   GET /api/doctors
// @access  Public
export const getAllDoctors = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const skip = (page - 1) * limit;
  let { search, sort = 'createdAt', order = 'desc', userId } = req.query;

  if (typeof sort === 'string' && sort.startsWith('-')) {
    sort = sort.slice(1);
    order = 'desc';
  }

  const allowedSortFields = ['specialization', 'experience', 'consultationFee', 'createdAt', 'updatedAt'];
  if (sort && !allowedSortFields.includes(sort)) {
    throw new ApiError(400, 'Invalid sort field');
  }

  if (order && !['asc', 'desc'].includes(order)) {
    throw new ApiError(400, 'Invalid sort order');
  }

  const queryString = JSON.stringify({ page, limit, search, sort, order, userId });
  const cacheKey = `doctors:all:${queryString}`;

  // Try Redis cache
  if (redisClient) {
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    } catch (err) {
      // Cache miss - continue
    }
  }

  // Filter only active doctors
  const activeDoctorUsers = await User.find({ role: 'doctor', isActive: true }).select('_id');
  const activeDoctorUserIds = activeDoctorUsers.map((u) => u._id);

  let filter = { userId: { $in: activeDoctorUserIds } };

  if (userId) {
    filter.userId = userId;
  }

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matchingUsers = await User.find({
      role: 'doctor',
      isActive: true,
      name: { $regex: escapedSearch, $options: 'i' },
    }).select('_id');
    const matchedUserIds = matchingUsers.map((u) => u._id);

    filter = {
      $and: [
        { userId: { $in: activeDoctorUserIds } },
        {
          $or: [
            { specialization: { $regex: escapedSearch, $options: 'i' } },
            { userId: { $in: matchedUserIds } },
          ],
        },
      ],
    };
  }

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };

  const [doctors, total] = await Promise.all([
    Doctor.find(filter)
      .populate('userId', 'name email phone profileImage isActive')
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
    Doctor.countDocuments(filter),
  ]);

  const responseData = {
    success: true,
    data: doctors,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };

  // Cache result
  if (redisClient) {
    try {
      await redisClient.set(cacheKey, JSON.stringify(responseData), 'EX', 300);
    } catch (err) {
      // ignore cache errors
    }
  }

  res.json(responseData);
});

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Public
export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate(
    'userId',
    'name email phone profileImage'
  );
  if (!doctor) {
    throw new ApiError(404, 'Doctor not found');
  }

  res.json({ success: true, data: doctor });
});

// @desc    Create doctor (admin creates user+doctor profile)
// @route   POST /api/doctors
// @access  Private/Admin
export const createDoctor = asyncHandler(async (req, res) => {
  const {
    name, email, password, phone,
    specialization, qualification, experience, consultationFee, biography, availability,
  } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

  const user = await User.create({ name, email, password: password || 'Doctor@123', role: 'doctor', phone });

  let doctor;
  try {
    doctor = await Doctor.create({
      userId: user._id,
      specialization,
      qualification,
      experience: experience || 0,
      consultationFee: consultationFee || 0,
      biography,
      availability: availability || [
        { day: 'Monday', startTime: '09:00', endTime: '17:00' },
        { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
        { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
        { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
        { day: 'Friday', startTime: '09:00', endTime: '17:00' },
      ],
    });
  } catch (err) {
    // Rollback user creation to prevent orphaned user record
    await User.findByIdAndDelete(user._id);
    throw err;
  }

  // Invalidate cache
  if (redisClient) {
    try {
      const keys = await redisClient.keys('doctors:all:*');
      if (keys.length > 0) await redisClient.del(...keys);
    } catch (err) {}
  }

  res.status(201).json({
    success: true,
    message: 'Doctor created successfully',
    data: { user, doctor },
  });
});

// @desc    Update doctor (admin or own doctor)
// @route   PUT /api/doctors/:id
// @access  Private/Admin or Doctor
export const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw new ApiError(404, 'Doctor not found');
  }

  // Authorization check: only admin or the doctor's own account
  if (
    req.user.role !== 'admin' &&
    doctor.userId.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Not authorized to update this doctor profile');
  }

  const allowedFields = ['specialization', 'qualification', 'experience', 'consultationFee', 'biography', 'availability'];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updateData[field] = req.body[field];
  });

  const updated = await Doctor.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('userId', 'name email phone profileImage');

  // Invalidate cache
  if (redisClient) {
    try {
      const keys = await redisClient.keys('doctors:all:*');
      if (keys.length > 0) await redisClient.del(...keys);
    } catch (err) {}
  }

  res.json({ success: true, message: 'Doctor updated successfully', data: updated });
});

// @desc    Delete doctor (admin)
// @route   DELETE /api/doctors/:id
// @access  Private/Admin
export const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    throw new ApiError(404, 'Doctor not found');
  }

  await Doctor.findByIdAndDelete(req.params.id);
  await User.findByIdAndUpdate(doctor.userId, { isActive: false });

  // Cancel any pending or approved appointments for this doctor to avoid orphaned appointments
  await Appointment.updateMany(
    { doctorId: req.params.id, status: { $in: ['pending', 'approved'] } },
    { status: 'cancelled' }
  );

  // Invalidate cache
  if (redisClient) {
    try {
      const keys = await redisClient.keys('doctors:all:*');
      if (keys.length > 0) await redisClient.del(...keys);
      await redisClient.del('dashboard:stats');
    } catch (err) {}
  }

  res.json({ success: true, message: 'Doctor deleted successfully' });
});

// @desc    Get doctor's own appointment stats
// @route   GET /api/doctors/stats
// @access  Private/Doctor
export const getDoctorStats = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [totalAppointments, pending, approved, completed, todayAppointments] = await Promise.all([
    Appointment.countDocuments({ doctorId: doctor._id }),
    Appointment.countDocuments({ doctorId: doctor._id, status: 'pending' }),
    Appointment.countDocuments({ doctorId: doctor._id, status: 'approved' }),
    Appointment.countDocuments({ doctorId: doctor._id, status: 'completed' }),
    Appointment.countDocuments({
      doctorId: doctor._id,
      appointmentDate: { $gte: today, $lt: tomorrow },
    }),
  ]);

  res.json({
    success: true,
    data: { totalAppointments, pending, approved, completed, todayAppointments },
  });
});

// @desc    Get doctor's patients (patients who booked appointments with this doctor)
// @route   GET /api/doctors/my-patients
// @access  Private/Doctor
export const getMyPatients = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found');
  }

  const appointments = await Appointment.find({ doctorId: doctor._id }).select('patientId');
  const patientIds = [...new Set(appointments.map((a) => a.patientId.toString()))];

  const PatientModel = (await import('../models/Patient.js')).default;
  const patients = await PatientModel.find({ _id: { $in: patientIds } })
    .populate('userId', 'name email phone profileImage');

  res.json({ success: true, data: patients });
});

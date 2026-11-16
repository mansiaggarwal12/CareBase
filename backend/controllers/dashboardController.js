import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import User from '../models/User.js';
import redisClient from '../config/redis.js';

// @desc    Get admin dashboard stats
// @route   GET /api/dashboard/admin/stats
// @access  Private/Admin
export const getAdminStats = asyncHandler(async (req, res) => {
  const cacheKey = 'dashboard:stats';

  if (redisClient) {
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    } catch (err) {}
  }

  const [
    totalPatients,
    totalDoctors,
    totalAppointments,
    pendingAppointments,
    completedAppointments,
    appointmentsByStatus,
    recentAppointments,
  ] = await Promise.all([
    Patient.countDocuments(),
    Doctor.countDocuments(),
    Appointment.countDocuments(),
    Appointment.countDocuments({ status: 'pending' }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          status: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]),
    Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name' } }),
  ]);

  const responseData = {
    success: true,
    data: {
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      completedAppointments,
      appointmentsByStatus,
      recentAppointments,
    },
  };

  if (redisClient) {
    try {
      await redisClient.set(cacheKey, JSON.stringify(responseData), 'EX', 120);
    } catch (err) {}
  }

  res.json(responseData);
});

// @desc    Get doctor dashboard stats
// @route   GET /api/dashboard/doctor/stats
// @access  Private/Doctor
export const getDoctorStats = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new ApiError(404, 'Doctor profile not found');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    totalAppointments,
    pending,
    approved,
    completed,
    todayAppointments,
    recentPatients,
  ] = await Promise.all([
    Appointment.countDocuments({ doctorId: doctor._id }),
    Appointment.countDocuments({ doctorId: doctor._id, status: 'pending' }),
    Appointment.countDocuments({ doctorId: doctor._id, status: 'approved' }),
    Appointment.countDocuments({ doctorId: doctor._id, status: 'completed' }),
    Appointment.find({
      doctorId: doctor._id,
      appointmentDate: { $gte: today, $lt: tomorrow },
    })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email phone' } })
      .sort({ appointmentTime: 1 }),
    Appointment.find({ doctorId: doctor._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } }),
  ]);

  res.json({
    success: true,
    data: {
      totalAppointments,
      pending,
      approved,
      completed,
      todayAppointments,
      recentPatients,
    },
  });
});

// @desc    Get patient dashboard stats
// @route   GET /api/dashboard/patient/stats
// @access  Private/Patient
export const getPatientStats = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) throw new ApiError(404, 'Patient profile not found');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalAppointments,
    upcoming,
    completed,
    recentAppointments,
  ] = await Promise.all([
    Appointment.countDocuments({ patientId: patient._id }),
    Appointment.countDocuments({
      patientId: patient._id,
      status: { $in: ['pending', 'approved'] },
      appointmentDate: { $gte: today },
    }),
    Appointment.countDocuments({ patientId: patient._id, status: 'completed' }),
    Appointment.find({ patientId: patient._id })
      .sort({ appointmentDate: -1 })
      .limit(5)
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } }),
  ]);

  res.json({
    success: true,
    data: {
      totalAppointments,
      upcoming,
      completed,
      recentAppointments,
    },
  });
});

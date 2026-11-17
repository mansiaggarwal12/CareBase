import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';

// @desc    Get current patient's profile
// @route   GET /api/patients/me
// @access  Private/Patient
export const getMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ userId: req.user._id }).populate(
    'userId',
    'name email phone profileImage'
  );
  if (!patient) {
    throw new ApiError(404, 'Patient profile not found');
  }
  res.json({ success: true, data: patient });
});

// @desc    Update current patient's profile
// @route   PUT /api/patients/me
// @access  Private/Patient
export const updateMyProfile = asyncHandler(async (req, res) => {
  let patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) {
    throw new ApiError(404, 'Patient profile not found');
  }

  const allowedFields = ['dateOfBirth', 'gender', 'bloodGroup', 'address', 'medicalHistory'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined && req.body[field] !== '') patient[field] = req.body[field];
  });
  await patient.save();

  if (req.body.name || req.body.phone) {
    const User = (await import('../models/User.js')).default;
    await User.findByIdAndUpdate(req.user._id, {
      ...(req.body.name && { name: req.body.name }),
      ...(req.body.phone && { phone: req.body.phone }),
    });
  }

  const updated = await Patient.findById(patient._id).populate(
    'userId',
    'name email phone profileImage'
  );

  res.json({ success: true, message: 'Profile updated successfully', data: updated });
});

// @desc    Get all patients (admin only)
// @route   GET /api/patients
// @access  Private/Admin
export const getAllPatients = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const skip = (page - 1) * limit;
  let { search, sort = 'createdAt', order = 'desc' } = req.query;

  if (typeof sort === 'string' && sort.startsWith('-')) {
    sort = sort.slice(1);
    order = 'desc';
  }

  const allowedSortFields = ['createdAt', 'updatedAt'];
  if (sort && !allowedSortFields.includes(sort)) {
    throw new ApiError(400, 'Invalid sort field');
  }

  if (order && !['asc', 'desc'].includes(order)) {
    throw new ApiError(400, 'Invalid sort order');
  }

  const filter = {};
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const User = (await import('../models/User.js')).default;
    const matchingUsers = await User.find({
      $or: [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
      ],
    }).select('_id');
    filter.userId = { $in: matchingUsers.map((u) => u._id) };
  }

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };

  const [patients, total] = await Promise.all([
    Patient.find(filter)
      .populate('userId', 'name email phone profileImage isActive')
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
    Patient.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: patients,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// @desc    Get patient by ID (admin, own patient, or assigned doctor)
// @route   GET /api/patients/:id
// @access  Private
export const getPatientById = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id).populate(
    'userId',
    'name email phone profileImage'
  );
  if (!patient) {
    throw new ApiError(404, 'Patient not found');
  }

  // Authorization
  if (req.user.role === 'admin') {
    // admin can see all
  } else if (req.user.role === 'patient') {
    if (patient.userId._id.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to view this patient');
    }
  } else if (req.user.role === 'doctor') {
    // Check if the doctor has any appointment with this patient
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) throw new ApiError(404, 'Doctor profile not found');
    const hasAppointment = await Appointment.exists({
      doctorId: doctor._id,
      patientId: patient._id,
    });
    if (!hasAppointment) {
      throw new ApiError(403, 'Not authorized to view this patient');
    }
  } else {
    throw new ApiError(403, 'Not authorized');
  }

  res.json({ success: true, data: patient });
});

// @desc    Update patient (own patient or admin)
// @route   PUT /api/patients/:id
// @access  Private
export const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    throw new ApiError(404, 'Patient not found');
  }

  if (
    req.user.role !== 'admin' &&
    patient.userId.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Not authorized to update this patient');
  }

  const allowedFields = ['dateOfBirth', 'gender', 'bloodGroup', 'address', 'medicalHistory'];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined && req.body[field] !== '') updateData[field] = req.body[field];
  });

  const updated = await Patient.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('userId', 'name email phone');

  if (req.body.name || req.body.phone) {
    const User = (await import('../models/User.js')).default;
    await User.findByIdAndUpdate(patient.userId, {
      ...(req.body.name && { name: req.body.name }),
      ...(req.body.phone && { phone: req.body.phone }),
    });
  }

  const refetched = await Patient.findById(req.params.id).populate('userId', 'name email phone profileImage');

  res.json({ success: true, message: 'Patient updated successfully', data: refetched });
});

// @desc    Get patient medical history with appointments + prescriptions
// @route   GET /api/patients/:id/history
// @access  Private (patient, doctor, admin)
export const getPatientHistory = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id).populate(
    'userId',
    'name email phone'
  );
  if (!patient) {
    throw new ApiError(404, 'Patient not found');
  }

  // Authorization
  if (req.user.role === 'admin') {
    // ok
  } else if (req.user.role === 'patient') {
    if (patient.userId._id.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const hasAppointment = await Appointment.exists({ doctorId: doctor._id, patientId: patient._id });
    if (!hasAppointment) throw new ApiError(403, 'Not authorized');
  } else {
    throw new ApiError(403, 'Not authorized');
  }

  const [appointments, prescriptions] = await Promise.all([
    Appointment.find({ patientId: patient._id })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .sort({ appointmentDate: -1 }),
    Prescription.find({ patientId: patient._id })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .sort({ createdAt: -1 }),
  ]);

  res.json({
    success: true,
    data: {
      patient,
      appointments,
      prescriptions,
    },
  });
});

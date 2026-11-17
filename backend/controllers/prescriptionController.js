import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Prescription from '../models/Prescription.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';

// @desc    Create prescription (doctor only)
// @route   POST /api/prescriptions
// @access  Private/Doctor
export const createPrescription = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) {
    throw new ApiError(404, 'Doctor profile not found');
  }

  const { patientId, appointmentId, medicines, instructions, diagnosis, notes } = req.body;

  const patient = await Patient.findById(patientId);
  if (!patient) {
    throw new ApiError(404, 'Patient not found');
  }

  // Doctor treatment authorization check: verify doctor has at least one appointment with this patient
  const Appointment = (await import('../models/Appointment.js')).default;
  const hasAppointment = await Appointment.exists({ doctorId: doctor._id, patientId });
  if (!hasAppointment) {
    throw new ApiError(403, 'Doctor is not authorized to create prescriptions for this patient');
  }

  // If appointmentId is provided, verify it exists and belongs to this doctor and patient
  if (appointmentId) {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      throw new ApiError(404, 'Referenced appointment not found');
    }
    if (
      appointment.doctorId.toString() !== doctor._id.toString() ||
      appointment.patientId.toString() !== patientId.toString()
    ) {
      throw new ApiError(400, 'Referenced appointment does not belong to this doctor and patient');
    }
  }

  // Validate medicines array has at least one complete medicine
  if (!Array.isArray(medicines) || medicines.length === 0) {
    throw new ApiError(400, 'Medicines must be a non-empty array with at least one item');
  }

  for (let i = 0; i < medicines.length; i++) {
    const med = medicines[i];
    if (!med.name || !med.dosage || !med.frequency || !med.duration) {
      throw new ApiError(400, `Medicine at index ${i} is missing required fields (name, dosage, frequency, duration)`);
    }
  }

  const prescription = await Prescription.create({
    patientId,
    doctorId: doctor._id,
    appointmentId,
    medicines,
    instructions,
    diagnosis,
    notes,
  });

  const populated = await Prescription.findById(prescription._id)
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
    .populate('appointmentId');

  res.status(201).json({
    success: true,
    message: 'Prescription created successfully',
    data: populated,
  });
});

// @desc    Get all prescriptions (role-based)
// @route   GET /api/prescriptions
// @access  Private
export const getAllPrescriptions = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const skip = (page - 1) * limit;
  let { sort = 'createdAt', order = 'desc' } = req.query;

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

  let filter = {};

  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) throw new ApiError(404, 'Doctor profile not found');
    filter.doctorId = doctor._id;
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) throw new ApiError(404, 'Patient profile not found');
    filter.patientId = patient._id;
  }
  // admin sees all

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };

  const [prescriptions, total] = await Promise.all([
    Prescription.find(filter)
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
      .populate('appointmentId')
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
    Prescription.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: prescriptions,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// @desc    Get prescription by ID (role-based)
// @route   GET /api/prescriptions/:id
// @access  Private
export const getPrescriptionById = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
    .populate('appointmentId');

  if (!prescription) {
    throw new ApiError(404, 'Prescription not found');
  }

  if (req.user.role === 'admin') {
    // ok
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor || prescription.doctorId._id.toString() !== doctor._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient || prescription.patientId._id.toString() !== patient._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
  }

  res.json({ success: true, data: prescription });
});

// @desc    Update prescription (doctor only)
// @route   PUT /api/prescriptions/:id
// @access  Private/Doctor
export const updatePrescription = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) throw new ApiError(404, 'Doctor profile not found');

  const prescription = await Prescription.findById(req.params.id);
  if (!prescription) throw new ApiError(404, 'Prescription not found');

  if (prescription.doctorId.toString() !== doctor._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this prescription');
  }

  const allowedFields = ['medicines', 'instructions', 'diagnosis', 'notes'];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updateData[field] = req.body[field];
  });

  const updated = await Prescription.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } });

  res.json({ success: true, message: 'Prescription updated successfully', data: updated });
});

// @desc    Delete prescription (admin or doctor)
// @route   DELETE /api/prescriptions/:id
// @access  Private/Admin or Doctor
export const deletePrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id);
  if (!prescription) throw new ApiError(404, 'Prescription not found');

  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor || prescription.doctorId.toString() !== doctor._id.toString()) {
      throw new ApiError(403, 'Not authorized to delete this prescription');
    }
  }
  // admin can always delete

  await Prescription.findByIdAndDelete(req.params.id);

  res.json({ success: true, message: 'Prescription deleted successfully' });
});

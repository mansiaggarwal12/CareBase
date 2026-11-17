import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import redisClient from '../config/redis.js';

// Helper: invalidate dashboard stats cache
const invalidateDashboardCache = async () => {
  if (redisClient) {
    try {
      await redisClient.del('dashboard:stats');
    } catch (err) {}
  }
};

// @desc    Create appointment (patient books)
// @route   POST /api/appointments
// @access  Private/Patient
export const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, appointmentDate, appointmentTime, reason } = req.body;

  // Find patient profile
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) {
    throw new ApiError(404, 'Patient profile not found');
  }

  // Verify doctor exists and is active
  const doctor = await Doctor.findById(doctorId).populate('userId');
  if (!doctor || (doctor.userId && !doctor.userId.isActive)) {
    throw new ApiError(404, 'Doctor not found or inactive');
  }

  // Check doctor availability schedule if defined
  if (doctor.availability && doctor.availability.length > 0) {
    const [year, month, day] = appointmentDate.split('T')[0].split('-').map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const selectedDay = dayNames[dateObj.getDay()];

    const matchingSlots = doctor.availability.filter(
      (slot) => slot.day === selectedDay
    );

    if (matchingSlots.length === 0) {
      throw new ApiError(400, `Doctor is not available on ${selectedDay}s`);
    }

    const isWithinHours = matchingSlots.some((slot) => {
      return appointmentTime >= slot.startTime && appointmentTime <= slot.endTime;
    });

    if (!isWithinHours) {
      const availableTimes = matchingSlots
        .map((s) => `${s.startTime} - ${s.endTime}`)
        .join(', ');
      throw new ApiError(
        400,
        `Doctor is only available between ${availableTimes} on ${selectedDay}s`
      );
    }
  }

  // Check for duplicate slot (handled by unique index, but explicit check gives better message)
  const existing = await Appointment.findOne({
    doctorId,
    appointmentDate: new Date(appointmentDate),
    appointmentTime,
  });
  if (existing) {
    throw new ApiError(400, 'This time slot is already booked for the selected doctor');
  }

  const appointment = await Appointment.create({
    patientId: patient._id,
    doctorId,
    appointmentDate,
    appointmentTime,
    reason,
  });

  await invalidateDashboardCache();

  const populated = await Appointment.findById(appointment._id)
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } });

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully',
    data: populated,
  });
});

// @desc    Get all appointments (role-based filtering)
// @route   GET /api/appointments
// @access  Private
export const getAllAppointments = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const skip = (page - 1) * limit;
  let { status, sort = 'appointmentDate', order = 'desc' } = req.query;

  if (typeof sort === 'string' && sort.startsWith('-')) {
    sort = sort.slice(1);
    order = 'desc';
  }

  const allowedSortFields = ['appointmentDate', 'appointmentTime', 'status', 'createdAt', 'updatedAt'];
  if (sort && !allowedSortFields.includes(sort)) {
    throw new ApiError(400, 'Invalid sort field');
  }

  if (order && !['asc', 'desc'].includes(order)) {
    throw new ApiError(400, 'Invalid sort order');
  }

  if (status && !['pending', 'approved', 'rejected', 'completed', 'cancelled'].includes(status)) {
    throw new ApiError(400, 'Invalid status filter value');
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

  if (status) {
    filter.status = status;
  }

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email phone' } })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email phone' } })
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
    Appointment.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: appointments,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// @desc    Get appointment by ID (role-based access)
// @route   GET /api/appointments/:id
// @access  Private
export const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email phone' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email phone' } });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  // Authorization
  if (req.user.role === 'admin') {
    // ok
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor || appointment.doctorId._id.toString() !== doctor._id.toString()) {
      throw new ApiError(403, 'Not authorized to view this appointment');
    }
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient || appointment.patientId._id.toString() !== patient._id.toString()) {
      throw new ApiError(403, 'Not authorized to view this appointment');
    }
  }

  res.json({ success: true, data: appointment });
});

// @desc    Update appointment (patient can update reason if pending)
// @route   PUT /api/appointments/:id
// @access  Private/Patient
export const updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient || appointment.patientId.toString() !== patient._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this appointment');
  }

  if (appointment.status !== 'pending') {
    throw new ApiError(400, 'Can only update appointments with pending status');
  }

  const { reason } = req.body;
  const updated = await Appointment.findByIdAndUpdate(
    req.params.id,
    { reason },
    { new: true, runValidators: true }
  ).populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } });

  await invalidateDashboardCache();

  res.json({ success: true, message: 'Appointment updated successfully', data: updated });
});

// @desc    Update appointment status (role-based)
// @route   PATCH /api/appointments/:id/status
// @access  Private
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  // Role-based status transitions
  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
    const allowedStatuses = ['approved', 'rejected', 'completed'];
    if (!allowedStatuses.includes(status)) {
      throw new ApiError(400, `Doctors can only set status to: ${allowedStatuses.join(', ')}`);
    }
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient || appointment.patientId.toString() !== patient._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
    if (status !== 'cancelled') {
      throw new ApiError(400, 'Patients can only cancel appointments');
    }
  } else if (req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized');
  }
  // Prevent invalid status transitions for doctors and patients
  if (req.user.role !== 'admin') {
    const allowedTransitions = {
      pending: ['approved', 'rejected', 'cancelled'],
      approved: ['completed', 'cancelled'],
      rejected: [],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[appointment.status].includes(status)) {
      throw new ApiError(
        400,
        `Cannot change appointment from ${appointment.status} to ${status}`
      );
    }
  }
  const updated = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } });

  await invalidateDashboardCache();

  res.json({ success: true, message: 'Appointment status updated', data: updated });
});

// @desc    Delete appointment (admin only)
// @route   DELETE /api/appointments/:id
// @access  Private/Admin
export const deleteAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  await invalidateDashboardCache();

  res.json({ success: true, message: 'Appointment deleted successfully' });
});

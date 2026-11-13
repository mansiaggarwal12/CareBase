const { validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

// GET /api/appointments  — filter by status, paginate
// Patient role: returns only appointments for their linked patient record
const getAppointments = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    // Patient role: scope to their own patient document
    if (req.user.role === 'patient') {
      const myPatient = await Patient.findOne({ user: req.user._id });
      if (!myPatient) {
        return res.json({ appointments: [], total: 0, page: 1, pages: 0 });
      }
      query.patient = myPatient._id;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Appointment.countDocuments(query);

    const appointments = await Appointment.find(query)
      .populate('patient', 'name age gender')
      .populate('doctor', 'name specialization')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      appointments,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/appointments/:id
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name age gender contact')
      .populate('doctor', 'name specialization contact');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Patient role: block access to other patients' appointments
    if (req.user.role === 'patient') {
      const myPatient = await Patient.findOne({ user: req.user._id });
      if (
        !myPatient ||
        appointment.patient?._id?.toString() !== myPatient._id.toString()
      ) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json(appointment);
  } catch (error) {
    next(error);
  }
};

// POST /api/appointments
const createAppointment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const appointment = await Appointment.create(req.body);
    const populated = await appointment.populate([
      { path: 'patient', select: 'name age' },
      { path: 'doctor', select: 'name specialization' },
    ]);
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// PUT /api/appointments/:id  — update status or details
const updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('patient', 'name age')
      .populate('doctor', 'name specialization');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json(appointment);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/appointments/:id
const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};

const { validationResult } = require('express-validator');
const Patient = require('../models/Patient');
const { getCache, setCache, deleteCache } = require('../config/redis');

// GET /api/patients  — search, filter, paginate
// Patient role: returns only their own linked record
const getPatients = async (req, res, next) => {
  try {
    // Patients can only see their own linked record
    if (req.user.role === 'patient') {
      const myRecord = await Patient.findOne({ user: req.user._id }).populate(
        'assignedDoctor',
        'name specialization'
      );
      const patients = myRecord ? [myRecord] : [];
      return res.json({ patients, total: patients.length, page: 1, pages: 1 });
    }

    const { name, isAdmitted, page = 1, limit = 10 } = req.query;

    const query = {};

    // Search by name (case-insensitive)
    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    // Filter by admission status
    if (isAdmitted !== undefined && isAdmitted !== '') {
      query.isAdmitted = isAdmitted === 'true';
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Patient.countDocuments(query);

    const patients = await Patient.find(query)
      .populate('assignedDoctor', 'name specialization')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      patients,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/patients/:id
// Patient role: only allowed if patient.user matches their userId
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      'assignedDoctor',
      'name specialization contact email'
    );
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Patient role: block access to other patients' records
    if (
      req.user.role === 'patient' &&
      patient.user?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(patient);
  } catch (error) {
    next(error);
  }
};

// POST /api/patients
const createPatient = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const patient = await Patient.create(req.body);
    // Invalidate dashboard cache when patient list changes
    await deleteCache('dashboard_stats');
    res.status(201).json(patient);
  } catch (error) {
    next(error);
  }
};

// PUT /api/patients/:id
const updatePatient = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('assignedDoctor', 'name specialization');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    await deleteCache('dashboard_stats');
    res.json(patient);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/patients/:id  (admin only)
const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    await deleteCache('dashboard_stats');
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
};

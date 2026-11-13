const path = require('path');
const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');

// GET /api/records
// Patient role: returns only records linked to their patient document
const getRecords = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'patient') {
      const myPatient = await Patient.findOne({ user: req.user._id });
      if (!myPatient) {
        return res.json([]);
      }
      query = { patient: myPatient._id };
    } else {
      const { patientId } = req.query;
      if (patientId) query = { patient: patientId };
    }

    const records = await MedicalRecord.find(query)
      .populate('patient', 'name age')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
};

// GET /api/records/:id
const getRecordById = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate('patient', 'name age gender')
      .populate('doctor', 'name specialization');

    if (!record) {
      return res.status(404).json({ message: 'Medical record not found' });
    }
    res.json(record);
  } catch (error) {
    next(error);
  }
};

// POST /api/records  (with optional file upload via Multer)
const createRecord = async (req, res, next) => {
  try {
    const { patient, doctor, diagnosis, prescription, notes } = req.body;

    if (!patient || !doctor || !diagnosis) {
      return res
        .status(400)
        .json({ message: 'Patient, doctor, and diagnosis are required' });
    }

    const recordData = { patient, doctor, diagnosis, prescription, notes };

    // Attach file info if uploaded via Multer
    if (req.file) {
      recordData.reportFile = req.file.filename;
      recordData.reportFileName = req.file.originalname;
    }

    const record = await MedicalRecord.create(recordData);
    const populated = await record.populate([
      { path: 'patient', select: 'name age' },
      { path: 'doctor', select: 'name specialization' },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// PUT /api/records/:id
const updateRecord = async (req, res, next) => {
  try {
    const updateData = req.body;
    if (req.file) {
      updateData.reportFile = req.file.filename;
      updateData.reportFileName = req.file.originalname;
    }

    const record = await MedicalRecord.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('patient', 'name age')
      .populate('doctor', 'name specialization');

    if (!record) {
      return res.status(404).json({ message: 'Medical record not found' });
    }
    res.json(record);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/records/:id
const deleteRecord = async (req, res, next) => {
  try {
    const record = await MedicalRecord.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Medical record not found' });
    }
    res.json({ message: 'Medical record deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// GET /api/records/download/:filename  — serve uploaded file
const downloadFile = (req, res, next) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '..', 'uploads', filename);
    res.download(filePath, (err) => {
      if (err) {
        res.status(404).json({ message: 'File not found' });
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
  downloadFile,
};

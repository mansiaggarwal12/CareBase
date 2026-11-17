import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import MedicalDocument from '../models/MedicalDocument.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Upload document
// @route   POST /api/documents
// @access  Private
export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file uploaded');
  }

  let { patientId, documentType } = req.body;

  if (!patientId && req.user.role === 'patient') {
    const patientProfile = await Patient.findOne({ userId: req.user._id });
    if (patientProfile) {
      patientId = patientProfile._id;
    }
  }

  if (!patientId) {
    // Clean up uploaded file if validation fails
    try {
      await fs.promises.unlink(req.file.path);
    } catch (e) {}
    throw new ApiError(400, 'Patient ID is required');
  }

  const patient = await Patient.findById(patientId);
  if (!patient) {
    try {
      await fs.promises.unlink(req.file.path);
    } catch (e) {}
    throw new ApiError(404, 'Patient not found');
  }

  // Authorization: patient can only upload for themselves; doctor for their patients; admin for any
  if (req.user.role === 'patient') {
    if (patient.userId.toString() !== req.user._id.toString()) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (e) {}
      throw new ApiError(403, 'Not authorized to upload documents for this patient');
    }
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const Appointment = (await import('../models/Appointment.js')).default;
    const hasAppointment = await Appointment.exists({ doctorId: doctor._id, patientId: patient._id });
    if (!hasAppointment) {
      try {
        await fs.promises.unlink(req.file.path);
      } catch (e) {}
      throw new ApiError(403, 'Not authorized to upload documents for this patient');
    }
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  const document = await MedicalDocument.create({
    patientId,
    uploadedBy: req.user._id,
    fileName: req.file.originalname,
    fileUrl,
    documentType: documentType || 'other',
  });

  res.status(201).json({
    success: true,
    message: 'Document uploaded successfully',
    data: document,
  });
});

// @desc    Get all documents (role-based)
// @route   GET /api/documents
// @access  Private
export const getAllDocuments = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const requestedLimit = parseInt(req.query.limit, 10) || 10;
  const limit = Math.min(Math.max(requestedLimit, 1), 100);
  const skip = (page - 1) * limit;
  let { documentType, sort = 'createdAt', order = 'desc' } = req.query;

  if (typeof sort === 'string' && sort.startsWith('-')) {
    sort = sort.slice(1);
    order = 'desc';
  }

  const allowedSortFields = ['createdAt', 'updatedAt', 'fileName', 'documentType'];
  if (sort && !allowedSortFields.includes(sort)) {
    throw new ApiError(400, 'Invalid sort field');
  }

  if (order && !['asc', 'desc'].includes(order)) {
    throw new ApiError(400, 'Invalid sort order');
  }

  if (documentType && !['report', 'prescription', 'scan', 'other'].includes(documentType)) {
    throw new ApiError(400, 'Invalid documentType filter value');
  }

  let filter = {};

  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) throw new ApiError(404, 'Doctor profile not found');
    const Appointment = (await import('../models/Appointment.js')).default;
    const appointments = await Appointment.find({ doctorId: doctor._id }).distinct('patientId');
    filter.patientId = { $in: appointments };
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) throw new ApiError(404, 'Patient profile not found');
    filter.patientId = patient._id;
  }
  // admin sees all

  if (documentType) filter.documentType = documentType;

  const sortObj = { [sort]: order === 'desc' ? -1 : 1 };

  const [documents, total] = await Promise.all([
    MedicalDocument.find(filter)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
      .populate('uploadedBy', 'name email role')
      .sort(sortObj)
      .skip(skip)
      .limit(limit),
    MedicalDocument.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: documents,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// @desc    Get document by ID (role-based)
// @route   GET /api/documents/:id
// @access  Private
export const getDocumentById = asyncHandler(async (req, res) => {
  const document = await MedicalDocument.findById(req.params.id)
    .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
    .populate('uploadedBy', 'name email role');

  if (!document) throw new ApiError(404, 'Document not found');

  if (req.user.role === 'admin') {
    // ok
  } else if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient || document.patientId._id.toString() !== patient._id.toString()) {
      throw new ApiError(403, 'Not authorized');
    }
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const Appointment = (await import('../models/Appointment.js')).default;
    const hasAppointment = await Appointment.exists({ doctorId: doctor._id, patientId: document.patientId._id });
    if (!hasAppointment) throw new ApiError(403, 'Not authorized');
  }

  res.json({ success: true, data: document });
});

// @desc    Delete document (owner or admin)
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = asyncHandler(async (req, res) => {
  const document = await MedicalDocument.findById(req.params.id);
  if (!document) throw new ApiError(404, 'Document not found');

  if (
    req.user.role !== 'admin' &&
    document.uploadedBy.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Not authorized to delete this document');
  }

  // Delete physical file from uploads folder to prevent orphaned files
  if (document.fileUrl) {
    const filename = path.basename(document.fileUrl);
    const filePath = path.join(__dirname, '..', 'uploads', filename);
    try {
      await fs.promises.unlink(filePath);
    } catch (err) {
      // file might have already been deleted or missing, continue
    }
  }

  await MedicalDocument.findByIdAndDelete(req.params.id);

  res.json({ success: true, message: 'Document deleted successfully' });
});

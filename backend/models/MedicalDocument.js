import mongoose from 'mongoose';

const medicalDocumentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: [true, 'Patient ID is required'],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader ID is required'],
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    documentType: {
      type: String,
      enum: ['report', 'prescription', 'scan', 'other'],
      default: 'other',
    },
  },
  { timestamps: true }
);

const MedicalDocument = mongoose.model('MedicalDocument', medicalDocumentSchema);
export default MedicalDocument;

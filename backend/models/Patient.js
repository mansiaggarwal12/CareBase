const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [0, 'Age cannot be negative'],
      max: [150, 'Age cannot exceed 150'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['Male', 'Female', 'Other'],
    },
    contact: {
      type: String,
      required: [true, 'Contact number is required'],
      match: [/^\d{10}$/, 'Contact must be a 10-digit number'],
    },
    address: {
      type: String,
      trim: true,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
      default: '',
    },
    medicalHistory: {
      type: [String],
      default: [],
    },
    // Referencing Doctor model
    assignedDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
    },
    isAdmitted: {
      type: Boolean,
      default: false,
    },
    // Links this patient record to a Patient-role user account
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

// Index for search by name
patientSchema.index({ name: 'text' });

// Index on isAdmitted for filtering
patientSchema.index({ isAdmitted: 1 });

// Sparse index on user — most records won't have a linked user
patientSchema.index({ user: 1 }, { sparse: true });

// Virtual: age category
patientSchema.virtual('ageCategory').get(function () {
  if (this.age < 18) return 'Minor';
  if (this.age < 60) return 'Adult';
  return 'Senior';
});

// Mongoose middleware: log when a patient is deleted
patientSchema.post('findOneAndDelete', function (doc) {
  if (doc) {
    console.log(`Patient record deleted: ${doc.name}`);
  }
});

module.exports = mongoose.model('Patient', patientSchema);

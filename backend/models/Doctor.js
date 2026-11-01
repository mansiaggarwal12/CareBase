const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
    },
    contact: {
      type: String,
      required: [true, 'Contact is required'],
      match: [/^\d{10}$/, 'Contact must be a 10-digit number'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    experience: {
      type: Number,
      default: 0,
      min: [0, 'Experience cannot be negative'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    // Reference to User account (if doctor has login)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

// Compound index on name + specialization for performance
doctorSchema.index({ name: 1, specialization: 1 });

// Virtual: years of experience label
doctorSchema.virtual('experienceLabel').get(function () {
  return `${this.experience} year${this.experience !== 1 ? 's' : ''} of experience`;
});

module.exports = mongoose.model('Doctor', doctorSchema);

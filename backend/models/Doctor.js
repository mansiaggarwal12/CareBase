import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    endTime: {
  type: String,
  required: true,
  match: /^([01]\d|2[0-3]):[0-5]\d$/,
  validate: {
    validator: function (value) {
      return !this.startTime || value > this.startTime;
    },
    message: 'End time must be later than start time',
  },
},
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true,
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
    },
    qualification: {
      type: String,
      required: [true, 'Qualification is required'],
      trim: true,
    },
    experience: {
      type: Number,
      default: 0,
      min: [0, 'Experience cannot be negative'],
    },
    consultationFee: {
      type: Number,
      default: 0,
      min: [0, 'Consultation fee cannot be negative'],
    },
    availability: [availabilitySchema],
    biography: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

doctorSchema.index({ userId: 1, specialization: 1 });

const Doctor = mongoose.model('Doctor', doctorSchema);
export default Doctor;

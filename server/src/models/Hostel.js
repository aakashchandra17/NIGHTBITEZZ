import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hostel name is required'],
      trim: true,
      maxlength: 80,
    },
    block: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    code: {
      type: String,
      required: [true, 'Hostel code is required'],
      trim: true,
      uppercase: true,
      unique: true,
      maxlength: 20,
    },
    deliveryNote: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

hostelSchema.index({ isActive: 1, name: 1 });

export const Hostel = mongoose.model('Hostel', hostelSchema);

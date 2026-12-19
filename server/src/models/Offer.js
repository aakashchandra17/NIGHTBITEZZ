import mongoose from 'mongoose';

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Offer title is required'],
      trim: true,
      maxlength: 100,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 240,
      default: '',
    },
    badgeText: {
      type: String,
      trim: true,
      maxlength: 40,
      default: 'MIDNIGHT DROP',
    },
    discountNote: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    bannerImageUrl: {
      type: String,
      default: '',
    },
    accentColor: {
      type: String,
      default: '#A855F7',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    startsAt: {
      type: Date,
      default: null,
    },
    endsAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

offerSchema.index({ isActive: 1, sortOrder: 1 });

export const Offer = mongoose.model('Offer', offerSchema);

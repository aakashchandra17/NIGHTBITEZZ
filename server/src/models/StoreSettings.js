import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
      immutable: true,
    },
    openTime: {
      type: String,
      default: '22:00',
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM (24-hour)'],
    },
    closeTime: {
      type: String,
      default: '03:00',
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM (24-hour)'],
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
      trim: true,
    },
    manualOverride: {
      type: String,
      enum: ['AUTO', 'FORCE_OPEN', 'FORCE_CLOSED'],
      default: 'AUTO',
    },
    closedMessage: {
      type: String,
      default: 'NIGHTBITEZZ drops snacks from 10:00 PM to 3:00 AM. Recharge and come back tonight!',
      maxlength: 240,
    },
    contactEmail: {
      type: String,
      default: 'support@nightbitezz.campus',
      trim: true,
    },
    contactPhone: {
      type: String,
      default: '+91 90000 00000',
      trim: true,
    },
    supportHandle: {
      type: String,
      default: '@nightbitezz.hq',
      trim: true,
    },
    deliveryNote: {
      type: String,
      default: 'Hostel rooms only • Fast midnight drop',
      trim: true,
    },
    codNote: {
      type: String,
      default: 'Cash on Delivery (COD) only',
      trim: true,
    },
  },
  { timestamps: true }
);

export const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);

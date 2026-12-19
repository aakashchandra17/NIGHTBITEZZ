import mongoose from 'mongoose';

const otpChallengeSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    codeHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true }
);

otpChallengeSchema.index({ phone: 1, createdAt: -1 });

export const OtpChallenge = mongoose.model('OtpChallenge', otpChallengeSchema);

import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    extraCheese: {
      type: Boolean,
      default: false,
    },
    extraCheeseFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'PREPARING', 'COMPLETED', 'REJECTED', 'CANCELLED'],
      required: true,
    },
    note: {
      type: String,
      default: '',
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    changedByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Order must contain at least one item',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFee: {
      type: Number,
      required: true,
      default: 5,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['COD'],
      default: 'COD',
      immutable: true,
    },
    deliveryInfo: {
      hostel: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hostel',
        required: true,
      },
      hostelName: {
        type: String,
        required: true,
        trim: true,
      },
      blockName: {
        type: String,
        default: '',
        trim: true,
      },
      roomNumber: {
        type: String,
        required: [true, 'Room number is required'],
        trim: true,
        maxlength: 20,
      },
      instructions: {
        type: String,
        default: '',
        trim: true,
        maxlength: 300,
      },
    },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'PREPARING', 'COMPLETED', 'REJECTED', 'CANCELLED'],
      default: 'PENDING',
    },
    stockDeducted: {
      type: Boolean,
      default: true,
    },
    stockRestored: {
      type: Boolean,
      default: false,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model('Order', orderSchema);

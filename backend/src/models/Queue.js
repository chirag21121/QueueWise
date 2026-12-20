import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Queue name is required'],
      trim: true,
    },
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
    currentServingNumber: {
      type: Number,
      default: 0,
    },
    nextTokenNumber: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed'],
      default: 'active',
    },
  },
  { timestamps: true }
);

queueSchema.index({ createdBy: 1 });
queueSchema.index({ status: 1 });

const Queue = mongoose.model('Queue', queueSchema);
export default Queue;

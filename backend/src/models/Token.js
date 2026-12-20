import mongoose from 'mongoose';

const tokenSchema = new mongoose.Schema(
  {
    queue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Queue',
      required: [true, 'Queue is required'],
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    tokenNumber: {
      type: Number,
      required: [true, 'Token number is required'],
    },
    status: {
      type: String,
      enum: ['waiting', 'called', 'serving', 'completed', 'cancelled', 'skipped'],
      default: 'waiting',
    },
    joinedAt: {
      type: Date,
      default: () => new Date(),
    },
    calledAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Prevent duplicate token numbers within the same queue
tokenSchema.index({ queue: 1, tokenNumber: 1 }, { unique: true });

tokenSchema.index({ queue: 1, status: 1 });
tokenSchema.index({ customer: 1 });

const Token = mongoose.model('Token', tokenSchema);
export default Token;

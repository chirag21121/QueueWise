import mongoose from 'mongoose';
import Token from '../models/Token.js';
import Queue from '../models/Queue.js';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/tokens/join/:queueId
export const joinQueue = async (req, res, next) => {
  try {
    const { queueId } = req.params;
    if (!isValidId(queueId)) {
      return res.status(400).json({ status: 'error', message: 'Invalid queue ID' });
    }

    // Atomically claim the next token number and increment the counter
    const queue = await Queue.findOneAndUpdate(
      { _id: queueId, status: 'active' },
      { $inc: { nextTokenNumber: 1 } },
      { new: false } // return pre-update doc so nextTokenNumber is the assigned number
    );

    if (!queue) {
      return res.status(404).json({
        status: 'error',
        message: 'Queue not found or is not active',
      });
    }

    const tokenNumber = queue.nextTokenNumber;

    const token = await Token.create({
      queue: queue._id,
      customer: req.user._id,
      tokenNumber,
      status: 'waiting',
    });

    res.status(201).json({ status: 'success', data: token });
  } catch (err) {
    next(err);
  }
};

// GET /api/tokens/my
export const getMyTokens = async (req, res, next) => {
  try {
    const tokens = await Token.find({ customer: req.user._id })
      .populate('queue', 'name businessName status currentServingNumber')
      .sort({ createdAt: -1 });

    res.json({ status: 'success', count: tokens.length, data: tokens });
  } catch (err) {
    next(err);
  }
};

// GET /api/tokens/:id
export const getToken = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ status: 'error', message: 'Invalid token ID' });
    }

    const token = await Token.findById(req.params.id)
      .populate('queue', 'name businessName status currentServingNumber createdBy')
      .populate('customer', 'name email');

    if (!token) {
      return res.status(404).json({ status: 'error', message: 'Token not found' });
    }

    const isOwner = token.customer?._id.toString() === req.user._id.toString();
    const isQueueAdmin =
      req.user.role === 'admin' &&
      token.queue.createdBy.toString() === req.user._id.toString();

    if (!isOwner && !isQueueAdmin) {
      return res.status(403).json({ status: 'error', message: 'Access denied' });
    }

    res.json({ status: 'success', data: token });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tokens/next/:queueId
export const callNextToken = async (req, res, next) => {
  try {
    const { queueId } = req.params;
    if (!isValidId(queueId)) {
      return res.status(400).json({ status: 'error', message: 'Invalid queue ID' });
    }

    const queue = await Queue.findById(queueId);
    if (!queue) {
      return res.status(404).json({ status: 'error', message: 'Queue not found' });
    }

    if (queue.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only manage queues you created',
      });
    }

    // Find the oldest waiting token
    const token = await Token.findOneAndUpdate(
      { queue: queueId, status: 'waiting' },
      { status: 'called', calledAt: new Date() },
      { new: true, sort: { tokenNumber: 1 } }
    );

    if (!token) {
      return res.status(200).json({
        status: 'success',
        message: 'No waiting tokens in this queue',
        data: null,
      });
    }

    // Update currentServingNumber on the queue
    await Queue.findByIdAndUpdate(queueId, {
      currentServingNumber: token.tokenNumber,
    });

    res.json({ status: 'success', data: token });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tokens/:id/status
export const updateTokenStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ status: 'error', message: 'Invalid token ID' });
    }

    const allowed = ['serving', 'completed', 'cancelled', 'skipped'];
    const { status } = req.body;

    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: `status must be one of: ${allowed.join(', ')}`,
      });
    }

    const token = await Token.findById(req.params.id).populate('queue', 'createdBy');
    if (!token) {
      return res.status(404).json({ status: 'error', message: 'Token not found' });
    }

    if (token.queue.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only manage tokens in queues you created',
      });
    }

    token.status = status;
    if (status === 'completed') token.completedAt = new Date();
    await token.save();

    res.json({ status: 'success', data: token });
  } catch (err) {
    next(err);
  }
};

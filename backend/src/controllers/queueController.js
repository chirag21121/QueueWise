import mongoose from 'mongoose';
import Queue from '../models/Queue.js';
import Token from '../models/Token.js';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/queues
export const createQueue = async (req, res, next) => {
  try {
    const { name, businessName, description } = req.body;

    if (!name || !businessName) {
      return res.status(400).json({
        status: 'error',
        message: 'name and businessName are required',
      });
    }

    const queue = await Queue.create({
      name,
      businessName,
      description,
      createdBy: req.user._id,
    });

    res.status(201).json({ status: 'success', data: queue });
  } catch (err) {
    next(err);
  }
};

// GET /api/queues
export const getQueues = async (req, res, next) => {
  try {
    const queues = await Queue.find({ status: 'active' })
      .select('name businessName description status currentServingNumber nextTokenNumber createdAt')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ status: 'success', count: queues.length, data: queues });
  } catch (err) {
    next(err);
  }
};

// GET /api/queues/:id
export const getQueue = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ status: 'error', message: 'Invalid queue ID' });
    }

    const queue = await Queue.findById(req.params.id).populate('createdBy', 'name email');
    if (!queue) {
      return res.status(404).json({ status: 'error', message: 'Queue not found' });
    }

    const waitingCount = await Token.countDocuments({
      queue: queue._id,
      status: 'waiting',
    });

    res.json({ status: 'success', data: { ...queue.toObject(), waitingCount } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/queues/:id
export const updateQueue = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ status: 'error', message: 'Invalid queue ID' });
    }

    const queue = await Queue.findById(req.params.id);
    if (!queue) {
      return res.status(404).json({ status: 'error', message: 'Queue not found' });
    }

    if (queue.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update queues you created',
      });
    }

    const { name, businessName, description } = req.body;
    if (name) queue.name = name;
    if (businessName) queue.businessName = businessName;
    if (description !== undefined) queue.description = description;

    await queue.save();
    res.json({ status: 'success', data: queue });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/queues/:id/status
export const updateQueueStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ status: 'error', message: 'Invalid queue ID' });
    }

    const { status } = req.body;
    const allowed = ['active', 'paused', 'completed'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        status: 'error',
        message: `status must be one of: ${allowed.join(', ')}`,
      });
    }

    const queue = await Queue.findById(req.params.id);
    if (!queue) {
      return res.status(404).json({ status: 'error', message: 'Queue not found' });
    }

    if (queue.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'You can only update queues you created',
      });
    }

    queue.status = status;
    await queue.save();

    res.json({ status: 'success', data: queue });
  } catch (err) {
    next(err);
  }
};

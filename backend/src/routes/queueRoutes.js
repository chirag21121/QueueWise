import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  createQueue,
  getQueues,
  getQueue,
  updateQueue,
  updateQueueStatus,
} from '../controllers/queueController.js';

const router = Router();

router.post('/',          protect, restrictTo('admin'), createQueue);
router.get('/',           protect, getQueues);
router.get('/:id',        protect, getQueue);
router.put('/:id',        protect, restrictTo('admin'), updateQueue);
router.patch('/:id/status', protect, restrictTo('admin'), updateQueueStatus);

export default router;

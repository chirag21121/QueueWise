import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import {
  joinQueue,
  getMyTokens,
  getToken,
  callNextToken,
  updateTokenStatus,
} from '../controllers/tokenController.js';

const router = Router();

// Static-segment routes first to avoid /:id swallowing them
router.post('/join/:queueId',      protect, restrictTo('customer'), joinQueue);
router.get('/my',                  protect, restrictTo('customer'), getMyTokens);
router.patch('/next/:queueId',     protect, restrictTo('admin'),    callNextToken);

// Dynamic-segment routes after
router.get('/:id',                 protect, getToken);
router.patch('/:id/status',        protect, restrictTo('admin'),    updateTokenStatus);

export default router;

import { Router } from 'express';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../middleware/actor.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const { action, status } = req.query;
  const limit = Math.min(Number(req.query.limit) || 100, 500);
  const filter = {};
  if (action) filter.action = action;
  if (status) filter.status = status;
  res.json(await AuditLog.find(filter).sort({ createdAt: -1 }).limit(limit).lean());
}));

export default router;

import { Router } from 'express';
import Hospital from '../models/Hospital.js';
import Patient from '../models/Patient.js';
import { addBlock } from '../blockchain/ledger.js';
import { logAudit } from '../middleware/audit.js';
import { asyncHandler, requireRole } from '../middleware/actor.js';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const hospitals = await Hospital.find().sort({ code: 1 }).lean();
  const stats = await Patient.aggregate([
    {
      $group: {
        _id: '$hospital',
        patients: { $sum: 1 },
        consenting: { $sum: { $cond: ['$consent.research', 1, 0] } },
        heart: { $sum: '$labels.heart' },
        diabetes: { $sum: '$labels.diabetes' },
        stroke: { $sum: '$labels.stroke' },
        kidney: { $sum: '$labels.kidney' },
        avgAge: { $avg: '$features.age' },
        smokers: { $sum: '$features.smoker' },
      },
    },
  ]);
  const byCode = Object.fromEntries(stats.map((s) => [s._id, s]));
  res.json(hospitals.map((h) => {
    const s = byCode[h.code] || { patients: 0, consenting: 0, avgAge: 0, smokers: 0 };
    const rate = (k) => (s.patients ? (s[k] || 0) / s.patients : 0);
    return {
      ...h,
      patients: s.patients,
      consenting: s.consenting,
      caseRates: { heart: rate('heart'), diabetes: rate('diabetes'), stroke: rate('stroke'), kidney: rate('kidney') },
      avgAge: Math.round(s.avgAge || 0),
      smokerRate: s.patients ? s.smokers / s.patients : 0,
    };
  }));
}));

router.patch('/:code/toggle', requireRole('admin'), asyncHandler(async (req, res) => {
  const h = await Hospital.findOne({ code: req.params.code });
  if (!h) return res.status(404).json({ error: 'Hospital not found' });
  h.active = !h.active;
  await h.save();
  const block = await addBlock('NODE', { hospital: h.code, active: h.active, by: req.actor.name });
  await logAudit(req, { action: h.active ? 'NODE_JOINED' : 'NODE_PAUSED', resource: h.code, block });
  res.json(h);
}));

export default router;

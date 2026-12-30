import { Router } from 'express';
import Patient from '../models/Patient.js';
import Hospital from '../models/Hospital.js';
import { addBlock } from '../blockchain/ledger.js';
import { sha256 } from '../blockchain/hash.js';
import { logAudit } from '../middleware/audit.js';
import { asyncHandler, requireRole } from '../middleware/actor.js';

const router = Router();

// Directory view: no medical values, only what a patient needs to find their own record.
router.get('/', asyncHandler(async (req, res) => {
  const { hospital, q } = req.query;
  const limit = Math.min(Number(req.query.limit) || 30, 100);
  const filter = {};
  if (hospital) filter.hospital = hospital;
  if (q) filter.pseudoId = { $regex: String(q).replace(/[^A-Za-z0-9-]/g, ''), $options: 'i' };
  const rows = await Patient.find(filter).select('pseudoId hospital consent').sort({ pseudoId: 1 }).limit(limit).lean();
  res.json(rows);
}));

// A patient viewing their own record sees everything.
router.get('/:pseudoId', asyncHandler(async (req, res) => {
  const p = await Patient.findOne({ pseudoId: req.params.pseudoId }).lean();
  if (!p) return res.status(404).json({ error: 'No patient with that ID' });
  res.json(p);
}));

router.patch('/:pseudoId/consent', requireRole('patient', 'admin'), asyncHandler(async (req, res) => {
  const p = await Patient.findOne({ pseudoId: req.params.pseudoId });
  if (!p) return res.status(404).json({ error: 'No patient with that ID' });
  const codes = (await Hospital.find().select('code').lean()).map((h) => h.code);
  const { research, sharedWith } = req.body;
  if (typeof research === 'boolean') p.consent.research = research;
  if (Array.isArray(sharedWith)) p.consent.sharedWith = sharedWith.filter((c) => codes.includes(c) && c !== p.hospital);
  await p.save();
  // Only a fingerprint of the consent goes on-chain, never medical data.
  const block = await addBlock('CONSENT', {
    patient: p.pseudoId,
    hospital: p.hospital,
    research: p.consent.research,
    sharedWith: [...p.consent.sharedWith],
    consentHash: sha256({ id: p.pseudoId, research: p.consent.research, sharedWith: [...p.consent.sharedWith] }),
  });
  await logAudit(req, { action: 'CONSENT_UPDATED', resource: p.pseudoId, details: { research: p.consent.research, sharedWith: p.consent.sharedWith }, block });
  res.json({ patient: p, block });
}));

export default router;

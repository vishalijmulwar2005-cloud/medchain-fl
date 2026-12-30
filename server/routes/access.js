import { Router } from 'express';
import Patient from '../models/Patient.js';
import Hospital from '../models/Hospital.js';
import { addBlock } from '../blockchain/ledger.js';
import { logAudit } from '../middleware/audit.js';
import { asyncHandler } from '../middleware/actor.js';

const router = Router();

// A hospital asks to view a record held by another hospital. The patient's on-chain consent decides.
router.post('/request', asyncHandler(async (req, res) => {
  const { pseudoId, requester, purpose = 'Treatment' } = req.body;
  const [p, h] = await Promise.all([
    Patient.findOne({ pseudoId }).lean(),
    Hospital.findOne({ code: requester }).lean(),
  ]);
  if (!p) return res.status(404).json({ error: 'No patient with that ID' });
  if (!h) return res.status(404).json({ error: 'Requesting hospital not found' });

  const granted = p.hospital === requester || p.consent.sharedWith.includes(requester);
  const reason = granted
    ? p.hospital === requester ? 'Record belongs to this hospital' : `Patient has shared this record with ${requester}`
    : `Patient has not shared this record with ${requester}`;

  const block = await addBlock('ACCESS', { patient: p.pseudoId, holder: p.hospital, requester, purpose, granted });
  await logAudit(req, { action: 'RECORD_ACCESS', resource: p.pseudoId, status: granted ? 'success' : 'denied', details: { requester, purpose, reason }, block });

  res.json({
    granted,
    reason,
    block,
    record: granted ? { pseudoId: p.pseudoId, hospital: p.hospital, features: p.features, labels: p.labels } : null,
  });
}));

export default router;

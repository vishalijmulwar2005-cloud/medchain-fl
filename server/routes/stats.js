import { Router } from 'express';
import Hospital from '../models/Hospital.js';
import Patient from '../models/Patient.js';
import Block from '../models/Block.js';
import TrainingRound from '../models/TrainingRound.js';
import GlobalModel from '../models/GlobalModel.js';
import AuditLog from '../models/AuditLog.js';
import { validateChain } from '../blockchain/ledger.js';
import { DISEASE_KEYS } from '../fl/diseases.js';
import { asyncHandler } from '../middleware/actor.js';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const [hospitals, activeHospitals, patients, consenting, blocks, roundCount, models, allRounds, deniedAccess, validation, blockTypes] = await Promise.all([
    Hospital.countDocuments(),
    Hospital.countDocuments({ active: true }),
    Patient.countDocuments(),
    Patient.countDocuments({ 'consent.research': true }),
    Block.countDocuments(),
    TrainingRound.countDocuments(),
    GlobalModel.find().lean(),
    TrainingRound.find().select('disease global createdAt').sort({ createdAt: -1 }).lean(),
    AuditLog.countDocuments({ status: 'denied' }),
    validateChain(),
    Block.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]),
  ]);
  const trained = models.filter((m) => m.version > 0);
  const latest = {};
  for (const r of allRounds) if (!latest[r.disease]) latest[r.disease] = r;
  const accs = Object.values(latest).map((r) => r.global.accuracy);
  res.json({
    hospitals, activeHospitals, patients, consenting, blocks, rounds: roundCount, deniedAccess,
    modelsTrained: trained.length,
    modelsTotal: DISEASE_KEYS.length,
    cumulativeEpsilon: models.reduce((s, m) => s + (m.cumulativeEpsilon || 0), 0),
    accuracy: accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : null,
    chainValid: validation.valid,
    firstInvalid: validation.firstInvalid,
    blockTypes: Object.fromEntries(blockTypes.map((b) => [b._id, b.count])),
    rawRecordsShared: 0, // by design: training moves weights, never records
  });
}));

export default router;

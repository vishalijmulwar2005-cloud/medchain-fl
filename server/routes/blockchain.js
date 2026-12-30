import { Router } from 'express';
import Block from '../models/Block.js';
import GlobalModel from '../models/GlobalModel.js';
import { getChain, validateChain, tamperBlock, restoreBlock } from '../blockchain/ledger.js';
import { logAudit } from '../middleware/audit.js';
import { asyncHandler, requireRole } from '../middleware/actor.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const { type, patient } = req.query;
  const limit = Math.min(Number(req.query.limit) || 60, 500);
  const filter = {};
  if (type) filter.type = type;
  if (patient) filter['data.patient'] = String(patient);
  const [blocks, total] = await Promise.all([
    Block.find(filter).sort({ index: -1 }).limit(limit).lean(),
    Block.countDocuments(),
  ]);
  res.json({ total, blocks });
}));

router.get('/validate', asyncHandler(async (_req, res) => {
  res.json(await validateChain());
}));

// Is the model the server is serving right now the one the ledger recorded?
router.get('/verify-model', asyncHandler(async (_req, res) => {
  const models = await GlobalModel.find().sort({ key: 1 }).lean();
  const results = [];
  for (const g of models) {
    const block = await Block.findOne({ 'data.modelHash': g.hash, 'data.disease': g.key }).sort({ index: -1 }).lean();
    results.push({ disease: g.key, verified: Boolean(block), version: g.version, modelHash: g.hash, blockIndex: block?.index ?? null });
  }
  res.json(results);
}));

router.post('/:index/tamper', requireRole('admin', 'auditor'), asyncHandler(async (req, res) => {
  const block = await tamperBlock(Number(req.params.index));
  await logAudit(req, { action: 'TAMPER_SIMULATED', resource: `block-${block.index}`, status: 'failed', details: { note: 'Demo attack: data edited without re-mining' } });
  res.json({ block, validation: await validateChain() });
}));

router.post('/:index/restore', requireRole('admin', 'auditor'), asyncHandler(async (req, res) => {
  const block = await restoreBlock(Number(req.params.index));
  await logAudit(req, { action: 'BLOCK_RESTORED', resource: `block-${block.index}` });
  res.json({ block, validation: await validateChain() });
}));

router.get('/chain/full', asyncHandler(async (_req, res) => res.json(await getChain())));

export default router;

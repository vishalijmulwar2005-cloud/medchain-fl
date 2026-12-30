import { Router } from 'express';
import Hospital from '../models/Hospital.js';
import Patient from '../models/Patient.js';
import GlobalModel from '../models/GlobalModel.js';
import TrainingRound from '../models/TrainingRound.js';
import { addBlock } from '../blockchain/ledger.js';
import { sha256 } from '../blockchain/hash.js';
import { getDisease, DISEASE_KEYS } from '../fl/diseases.js';
import { vectorize, trainLocal, evaluate, initModel, predictProba } from '../fl/model.js';
import { modelDelta, privatise, fedAvg, roundEpsilon, hashModel, DELTA } from '../fl/federated.js';
import { logAudit } from '../middleware/audit.js';
import { asyncHandler, requireRole } from '../middleware/actor.js';

const router = Router();
const r4 = (n) => Math.round(n * 10000) / 10000;

// Reads ?disease= or body.disease and rejects unknown diseases.
function diseaseFrom(req, res) {
  const key = String(req.body?.disease || req.query.disease || 'heart');
  const d = getDisease(key);
  if (!d) res.status(400).json({ error: `Unknown disease "${key}". Use one of: ${DISEASE_KEYS.join(', ')}` });
  return d;
}

export async function getGlobal(disease) {
  let g = await GlobalModel.findOne({ key: disease.key });
  if (!g) {
    const m = initModel(disease.features.length);
    g = await GlobalModel.create({ key: disease.key, ...m, hash: hashModel(m) });
  }
  return g;
}

router.get('/model', asyncHandler(async (req, res) => {
  const d = diseaseFrom(req, res); if (!d) return;
  const g = await getGlobal(d);
  res.json({ disease: d.key, features: d.features, weights: g.weights, bias: g.bias, version: g.version, hash: g.hash, cumulativeEpsilon: g.cumulativeEpsilon, delta: DELTA, updatedAt: g.updatedAt });
}));

// All diseases at once, for the dashboard.
router.get('/models', asyncHandler(async (_req, res) => {
  const models = await GlobalModel.find().lean();
  const last = await TrainingRound.aggregate([{ $sort: { round: -1 } }, { $group: { _id: '$disease', latest: { $first: '$$ROOT' } } }]);
  const byDisease = Object.fromEntries(last.map((l) => [l._id, l.latest]));
  res.json(DISEASE_KEYS.map((key) => {
    const g = models.find((m) => m.key === key);
    const r = byDisease[key];
    return { disease: key, version: g?.version ?? 0, hash: g?.hash, cumulativeEpsilon: g?.cumulativeEpsilon ?? 0, accuracy: r?.global?.accuracy ?? null, f1: r?.global?.f1 ?? null };
  }));
}));

router.get('/rounds', asyncHandler(async (req, res) => {
  const filter = req.query.disease ? { disease: String(req.query.disease) } : {};
  res.json(await TrainingRound.find(filter).sort({ disease: 1, round: 1 }).lean());
}));

router.post('/round', requireRole('admin'), asyncHandler(async (req, res) => {
  const d = diseaseFrom(req, res); if (!d) return;
  const started = Date.now();
  const num = (v, def, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(Number(v)) ? Number(v) : def));
  const config = {
    epochs: Math.round(num(req.body.epochs, 3, 1, 20)),
    learningRate: num(req.body.learningRate, 0.1, 0.001, 1),
    dpEnabled: req.body.dpEnabled !== false,
    noiseMultiplier: num(req.body.noiseMultiplier, 1, 0, 5),
    clipNorm: num(req.body.clipNorm, 0.5, 0.05, 10),
  };

  const hospitals = await Hospital.find({ active: true }).lean();
  if (hospitals.length < 2) return res.status(400).json({ error: 'At least two hospitals must be active to run a federated round. Turn more on under Hospitals.' });

  const g = await getGlobal(d);
  const global = { weights: g.weights, bias: g.bias };
  const round = g.version + 1;

  // 1. Local training inside each hospital. Only consenting patients are used.
  const updates = [];
  for (const h of hospitals) {
    const rows = await Patient.find({ hospital: h.code, split: 'train', 'consent.research': true }).select('features labels').lean();
    if (!rows.length) continue;
    const X = rows.map((r) => vectorize(r.features, d.features));
    const y = rows.map((r) => r.labels[d.key]);
    const local = trainLocal(global, X, y, config);
    const localMetrics = evaluate(local, X, y);
    const { delta, norm, clipped } = privatise(modelDelta(local, global), config);
    updates.push({
      hospital: h.code,
      samples: rows.length,
      delta,
      localAccuracy: r4(localMetrics.accuracy),
      localLoss: r4(localMetrics.loss),
      updateNorm: r4(norm),
      clipped,
      updateHash: sha256({ disease: d.key, hospital: h.code, round, delta }),
    });
  }
  if (updates.length < 2) return res.status(400).json({ error: 'Fewer than two hospitals have consenting patients.' });

  // 2. Aggregation: the server only ever sees privatised weight updates.
  const next = fedAvg(global, updates);

  // 3. Evaluate on the held-out test patients of every hospital.
  const test = await Patient.find({ split: 'test' }).select('features labels').lean();
  const metrics = evaluate(next, test.map((t) => vectorize(t.features, d.features)), test.map((t) => t.labels[d.key]));

  const epsilon = roundEpsilon(config);
  const cumulativeEpsilon = epsilon ? g.cumulativeEpsilon + epsilon : g.cumulativeEpsilon;
  const modelHash = hashModel(next);

  // 4. Anchor the round on the ledger.
  const block = await addBlock('AGGREGATION', {
    disease: d.key,
    round,
    modelHash,
    previousModelHash: g.hash,
    accuracy: r4(metrics.accuracy),
    participants: updates.map((u) => ({ hospital: u.hospital, samples: u.samples, updateHash: u.updateHash })),
    dp: config.dpEnabled ? { noiseMultiplier: config.noiseMultiplier, clipNorm: config.clipNorm, epsilon: epsilon && r4(epsilon) } : null,
  });

  g.weights = next.weights;
  g.bias = next.bias;
  g.version = round;
  g.hash = modelHash;
  g.cumulativeEpsilon = cumulativeEpsilon;
  await g.save();

  const saved = await TrainingRound.create({
    disease: d.key,
    round,
    config,
    participants: updates.map(({ delta, ...rest }) => rest),
    global: Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, r4(v)])),
    epsilon: epsilon && r4(epsilon),
    cumulativeEpsilon: r4(cumulativeEpsilon),
    modelHash,
    blockIndex: block.index,
    durationMs: Date.now() - started,
  });
  await logAudit(req, { action: 'FL_ROUND', resource: `${d.key}-round-${round}`, details: { disease: d.key, accuracy: r4(metrics.accuracy), participants: updates.length }, block });
  res.json(saved);
}));

router.post('/reset', requireRole('admin'), asyncHandler(async (req, res) => {
  const d = diseaseFrom(req, res); if (!d) return;
  const m = initModel(d.features.length);
  const hash = hashModel(m);
  await GlobalModel.findOneAndUpdate({ key: d.key }, { ...m, version: 0, hash, cumulativeEpsilon: 0 }, { upsert: true });
  await TrainingRound.deleteMany({ disease: d.key });
  // History is not erased from the ledger: the reset itself is recorded.
  const block = await addBlock('RESET', { disease: d.key, modelHash: hash, by: req.actor.name, note: `${d.name} model reset to zero weights` });
  await logAudit(req, { action: 'FL_RESET', resource: `${d.key}-model`, block });
  res.json({ ok: true });
}));

// Try a trained global model on a new patient profile.
router.post('/predict', asyncHandler(async (req, res) => {
  const d = diseaseFrom(req, res); if (!d) return;
  const g = await getGlobal(d);
  const f = req.body.features || {};
  const missing = d.features.filter((k) => !Number.isFinite(Number(f[k])) || f[k] === '');
  if (missing.length) return res.status(400).json({ error: `Fill in: ${missing.join(', ')}` });
  const x = vectorize(f, d.features);
  const risk = predictProba({ weights: g.weights, bias: g.bias }, x);
  const contributions = d.features.map((k, i) => ({ feature: k, value: r4(g.weights[i] * x[i]) }));
  res.json({ disease: d.key, risk: r4(risk), modelVersion: g.version, contributions });
}));

export default router;

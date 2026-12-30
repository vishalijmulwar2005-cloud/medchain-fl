import Hospital from '../models/Hospital.js';
import Patient from '../models/Patient.js';
import Block from '../models/Block.js';
import GlobalModel from '../models/GlobalModel.js';
import TrainingRound from '../models/TrainingRound.js';
import AuditLog from '../models/AuditLog.js';
import { HOSPITALS, generatePatients } from '../fl/syntheticData.js';
import { ensureGenesis, addBlock } from '../blockchain/ledger.js';
import { initModel } from '../fl/model.js';
import { DISEASES } from '../fl/diseases.js';
import { hashModel } from '../fl/federated.js';
import { sha256 } from '../blockchain/hash.js';

export async function seedDatabase({ reset = false } = {}) {
  // Databases created by the single-disease version are rebuilt automatically.
  const outdated = await Patient.exists({ 'labels.heart': { $exists: false } });
  if (reset || outdated) {
    await Promise.all([Hospital, Patient, Block, GlobalModel, TrainingRound, AuditLog].map((M) => M.deleteMany({})));
  }
  if ((await Hospital.countDocuments()) > 0) return false;

  await ensureGenesis();
  for (const h of HOSPITALS) {
    const { size, ageMean, smokeRate, ...info } = h;
    await Hospital.create({ ...info, nodeAddress: `0x${sha256(`node-${h.code}`).slice(0, 40)}` });
    await Patient.insertMany(generatePatients(h));
    const block = await addBlock('NODE', { hospital: h.code, active: true, note: `${h.name} joined the consortium` });
    await AuditLog.create({ actor: 'System', role: 'admin', action: 'NODE_JOINED', resource: h.code, blockIndex: block.index, blockHash: block.hash });
  }
  for (const d of DISEASES) {
    const m = initModel(d.features.length);
    await GlobalModel.create({ key: d.key, ...m, hash: hashModel(m) });
  }
  return true;
}

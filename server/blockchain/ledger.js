// Ledger backed by MongoDB. Writes are queued so two requests can never mine the same index.
import Block from '../models/Block.js';
import { DIFFICULTY, mineBlock, validateBlocks } from './pow.js';

let queue = Promise.resolve();

export async function ensureGenesis() {
  const count = await Block.countDocuments();
  if (count > 0) return;
  const genesis = mineBlock({
    index: 0,
    timestamp: Date.now(),
    type: 'GENESIS',
    data: { message: 'MedChain FL consortium ledger created', difficulty: DIFFICULTY },
    previousHash: '0'.repeat(64),
  });
  await Block.create({ ...genesis, replica: genesis.data });
}

export function addBlock(type, rawData) {
  // Plain JSON only, so what we hash is exactly what MongoDB stores.
  const data = JSON.parse(JSON.stringify(rawData));
  const job = queue.then(async () => {
    const last = await Block.findOne().sort({ index: -1 }).lean();
    const mined = mineBlock({
      index: last.index + 1,
      timestamp: Date.now(),
      type,
      data,
      previousHash: last.hash,
    });
    const doc = await Block.create({ ...mined, replica: data });
    const { replica, ...block } = doc.toObject();
    return block;
  });
  queue = job.catch(() => {});
  return job;
}

export async function getChain() {
  return Block.find().sort({ index: 1 }).lean();
}

export async function validateChain() {
  return validateBlocks(await getChain());
}

// Demo only: change a block's data without re-mining, the way an attacker editing the DB would.
export async function tamperBlock(index) {
  const block = await Block.findOne({ index }).lean();
  if (!block) throw new Error(`Block ${index} not found`);
  if (index === 0) throw new Error('Pick a block after the genesis block');
  const forged = { ...block.data, forged: true, note: 'Record edited directly in the database' };
  if (typeof forged.accuracy === 'number') forged.accuracy = 0.99;
  if (typeof forged.research === 'boolean') forged.research = !forged.research;
  if (typeof forged.granted === 'boolean') forged.granted = !forged.granted;
  await Block.updateOne({ index }, { $set: { data: forged, tampered: true } });
  return Block.findOne({ index }).lean();
}

// Restores the data from the replica copy other nodes hold.
export async function restoreBlock(index) {
  const block = await Block.findOne({ index }).select('+replica').lean();
  if (!block) throw new Error(`Block ${index} not found`);
  await Block.updateOne({ index }, { $set: { data: block.replica, tampered: false } });
  return Block.findOne({ index }).lean();
}

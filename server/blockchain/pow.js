// Pure proof-of-work helpers (no database), so they can be unit-tested on their own.
import { sha256, stableStringify } from './hash.js';

export const DIFFICULTY = Number(process.env.POW_DIFFICULTY || 3);

export function computeHash({ index, timestamp, type, data, previousHash, nonce }) {
  return sha256(`${index}|${timestamp}|${type}|${stableStringify(data)}|${previousHash}|${nonce}`);
}

export function mineBlock(fields, difficulty = DIFFICULTY) {
  const target = '0'.repeat(difficulty);
  let nonce = 0;
  let hash = computeHash({ ...fields, nonce });
  while (!hash.startsWith(target)) {
    nonce += 1;
    hash = computeHash({ ...fields, nonce });
  }
  return { ...fields, nonce, hash };
}

// Checks every block: its own hash, proof of work, and link to the previous block.
export function validateBlocks(blocks, difficulty = DIFFICULTY) {
  const target = '0'.repeat(difficulty);
  const issues = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const b = blocks[i];
    const recomputed = computeHash(b);
    if (recomputed !== b.hash) {
      issues.push({ index: b.index, reason: 'Stored hash does not match block contents (data was altered)' });
    } else if (!b.hash.startsWith(target)) {
      issues.push({ index: b.index, reason: 'Hash does not satisfy proof of work' });
    }
    if (i > 0 && b.previousHash !== blocks[i - 1].hash) {
      issues.push({ index: b.index, reason: 'Link to previous block is broken' });
    }
  }
  const firstInvalid = issues.length ? Math.min(...issues.map((x) => x.index)) : null;
  return { valid: issues.length === 0, length: blocks.length, difficulty, firstInvalid, issues };
}

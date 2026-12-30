// Federated averaging with client-side differential privacy (clip + Gaussian noise).
import { sha256 } from '../blockchain/hash.js';

export const DELTA = 1e-5;

function gaussian() {
  // Box-Muller transform
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function modelDelta(local, global) {
  return {
    weights: local.weights.map((w, i) => w - global.weights[i]),
    bias: local.bias - global.bias,
  };
}

export function l2Norm(delta) {
  return Math.sqrt(delta.weights.reduce((s, w) => s + w * w, 0) + delta.bias * delta.bias);
}

// Each hospital privatises its own update before it leaves the building.
export function privatise(delta, { dpEnabled, clipNorm, noiseMultiplier }) {
  const norm = l2Norm(delta);
  if (!dpEnabled) return { delta, norm, clipped: false };
  const scale = Math.min(1, clipNorm / (norm || 1e-12));
  const sd = noiseMultiplier * clipNorm;
  return {
    delta: {
      weights: delta.weights.map((w) => w * scale + sd * gaussian()),
      bias: delta.bias * scale + sd * gaussian(),
    },
    norm,
    clipped: scale < 1,
  };
}

// Weighted average of updates by number of training samples (FedAvg, McMahan et al. 2017).
export function fedAvg(global, updates) {
  const total = updates.reduce((s, u) => s + u.samples, 0);
  const weights = global.weights.map((w, k) => w + updates.reduce((s, u) => s + (u.samples / total) * u.delta.weights[k], 0));
  const bias = global.bias + updates.reduce((s, u) => s + (u.samples / total) * u.delta.bias, 0);
  return { weights, bias };
}

// Gaussian mechanism: epsilon for one release at noise multiplier z with sensitivity = clipNorm.
// Rounds are added up (basic composition), which over-estimates the true cost: a safe upper bound.
export function roundEpsilon({ dpEnabled, noiseMultiplier }) {
  if (!dpEnabled || !noiseMultiplier) return null;
  return Math.sqrt(2 * Math.log(1.25 / DELTA)) / noiseMultiplier;
}

export function hashModel(model) {
  return sha256({ weights: model.weights.map((w) => Number(w.toFixed(8))), bias: Number(model.bias.toFixed(8)) });
}

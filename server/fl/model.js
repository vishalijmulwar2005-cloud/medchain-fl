// Logistic regression, written from scratch. Works for any disease in fl/diseases.js:
// the number of weights equals the number of features that disease uses.
import { NORM } from './diseases.js';

export function vectorize(values, featureKeys) {
  return featureKeys.map((k) => (Number(values[k]) - NORM[k][0]) / NORM[k][1]);
}

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

export function initModel(size) {
  return { weights: Array.from({ length: size }, () => 0), bias: 0 };
}

export function predictProba(model, x) {
  let z = model.bias;
  for (let i = 0; i < x.length; i += 1) z += model.weights[i] * x[i];
  return sigmoid(z);
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Mini-batch gradient descent starting from the current global model.
export function trainLocal(start, X, y, { epochs = 3, learningRate = 0.1, batchSize = 32, l2 = 0.001 } = {}) {
  const w = start.weights.slice();
  let b = start.bias;
  const idx = X.map((_, i) => i);
  for (let e = 0; e < epochs; e += 1) {
    const order = shuffle(idx);
    for (let s = 0; s < order.length; s += batchSize) {
      const batch = order.slice(s, s + batchSize);
      const gw = w.map(() => 0);
      let gb = 0;
      for (const i of batch) {
        const err = predictProba({ weights: w, bias: b }, X[i]) - y[i];
        for (let k = 0; k < w.length; k += 1) gw[k] += err * X[i][k];
        gb += err;
      }
      for (let k = 0; k < w.length; k += 1) w[k] -= learningRate * (gw[k] / batch.length + l2 * w[k]);
      b -= learningRate * (gb / batch.length);
    }
  }
  return { weights: w, bias: b };
}

export function evaluate(model, X, y) {
  if (!X.length) return { accuracy: 0, loss: 0, precision: 0, recall: 0, f1: 0 };
  let tp = 0, fp = 0, tn = 0, fn = 0, loss = 0;
  for (let i = 0; i < X.length; i += 1) {
    const p = Math.min(Math.max(predictProba(model, X[i]), 1e-7), 1 - 1e-7);
    loss += -(y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p));
    const pred = p >= 0.5 ? 1 : 0;
    if (pred === 1 && y[i] === 1) tp += 1;
    else if (pred === 1) fp += 1;
    else if (y[i] === 0) tn += 1;
    else fn += 1;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { accuracy: (tp + tn) / X.length, loss: loss / X.length, precision, recall, f1 };
}

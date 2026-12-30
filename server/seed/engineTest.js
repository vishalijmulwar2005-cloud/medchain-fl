// Runs the blockchain and federated learning engine for every disease, without MongoDB.
// Usage: npm run test:engine
import { HOSPITALS, generatePatients } from '../fl/syntheticData.js';
import { DISEASES } from '../fl/diseases.js';
import { vectorize, initModel, trainLocal, evaluate } from '../fl/model.js';
import { modelDelta, privatise, fedAvg, roundEpsilon } from '../fl/federated.js';
import { mineBlock, validateBlocks } from '../blockchain/pow.js';

const data = HOSPITALS.map((h) => generatePatients(h));
const all = data.flat();
console.log(`Patients: ${all.length}`);

for (const d of DISEASES) {
  const test = all.filter((r) => r.split === 'test');
  const tX = test.map((r) => vectorize(r.features, d.features));
  const tY = test.map((r) => r.labels[d.key]);
  const prevalence = all.reduce((s, r) => s + r.labels[d.key], 0) / all.length;
  const results = [];
  for (const dpEnabled of [false, true]) {
    let g = initModel(d.features.length);
    let eps = 0;
    const cfg = { epochs: 3, learningRate: 0.1, dpEnabled, clipNorm: 0.5, noiseMultiplier: 1 };
    for (let r = 1; r <= 10; r += 1) {
      const ups = data.map((rows) => {
        const t = rows.filter((x) => x.split === 'train' && x.consent.research);
        const X = t.map((x) => vectorize(x.features, d.features));
        const y = t.map((x) => x.labels[d.key]);
        return { samples: X.length, ...privatise(modelDelta(trainLocal(g, X, y, cfg), g), cfg) };
      });
      g = fedAvg(g, ups);
      eps += roundEpsilon(cfg) || 0;
    }
    const m = evaluate(g, tX, tY);
    results.push(`${dpEnabled ? 'with DP' : 'no DP'} acc=${(m.accuracy * 100).toFixed(1)}% f1=${m.f1.toFixed(2)}`);
  }
  console.log(`${d.name.padEnd(24)} cases=${(prevalence * 100).toFixed(0)}%  ${results.join('  |  ')}`);
}

const chain = [mineBlock({ index: 0, timestamp: Date.now(), type: 'GENESIS', data: { m: 'g' }, previousHash: '0'.repeat(64) })];
for (let i = 1; i < 5; i += 1) chain.push(mineBlock({ index: i, timestamp: Date.now(), type: 'CONSENT', data: { research: true, i }, previousHash: chain[i - 1].hash }));
console.log('Chain valid:', validateBlocks(chain).valid);
chain[2] = { ...chain[2], data: { research: false, i: 2 } };
const v = validateBlocks(chain);
console.log('After tamper valid:', v.valid, 'first invalid block:', v.firstInvalid);

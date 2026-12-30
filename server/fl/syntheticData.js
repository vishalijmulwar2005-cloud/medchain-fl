// Synthetic patient records. Each hospital has a different population (non-IID data),
// the realistic situation federated learning has to handle. Risk formulas follow the
// direction of well-known clinical risk factors; the exact numbers are illustrative.
import { sha256 } from '../blockchain/hash.js';

export const HOSPITALS = [
  { code: 'NCH', name: 'Nagpur Central Hospital', city: 'Nagpur', type: 'Multi-specialty', color: '#0E7C7B', size: 600, ageMean: 56, smokeRate: 0.28 },
  { code: 'VHI', name: 'Vidarbha Heart Institute', city: 'Nagpur', type: 'Cardiac centre', color: '#2B59C3', size: 450, ageMean: 61, smokeRate: 0.36 },
  { code: 'WRC', name: 'Wardha Rural Clinic', city: 'Wardha', type: 'Primary care', color: '#B7791F', size: 250, ageMean: 44, smokeRate: 0.34 },
  { code: 'ACH', name: 'Amravati City Hospital', city: 'Amravati', type: 'District hospital', color: '#8E44AD', size: 380, ageMean: 50, smokeRate: 0.22 },
];

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

export function generatePatients(hospital, seed = 42) {
  const rand = mulberry32(seed + hospital.code.charCodeAt(0) * 97 + hospital.code.charCodeAt(2));
  const normal = (mean, sd) => {
    const u = rand() || 1e-9, v = rand() || 1e-9;
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const bern = (p) => (rand() < p ? 1 : 0);
  const others = HOSPITALS.map((h) => h.code).filter((c) => c !== hospital.code);
  const out = [];

  for (let i = 0; i < hospital.size; i += 1) {
    const age = Math.round(clamp(normal(hospital.ageMean, 13), 18, 90));
    const sex = bern(0.52);
    const smoker = bern(hospital.smokeRate * (sex ? 1.3 : 0.6));
    const familyHistory = bern(0.3);
    const bmi = +clamp(normal(26 + (age - 50) * 0.03, 4.5), 16, 45).toFixed(1);
    const systolicBP = Math.round(clamp(normal(118 + (age - 40) * 0.45 + (bmi - 25) * 0.8, 14), 90, 200));
    const hypertension = systolicBP >= 140 || bern(0.05) ? 1 : 0;
    const cholesterol = Math.round(clamp(normal(190 + (age - 50) * 0.6, 35), 120, 320));
    const insulin = +clamp(normal(10 + (bmi - 25) * 1.1, 5), 2, 60).toFixed(1);

    // Diabetes status drives glucose, so glucose is a strong (but not perfect) signal.
    const diabetes = bern(sigmoid(-2.2 + 0.035 * (age - 50) + 0.12 * (bmi - 27) + 0.07 * (insulin - 14) + 1.0 * familyHistory + 0.01 * (systolicBP - 130)));
    const glucose = Math.round(clamp(normal(diabetes ? 138 : 102, diabetes ? 32 : 18), 65, 320));

    const heart = bern(sigmoid(-0.9 + 0.045 * (age - 50) + 0.07 * (bmi - 27) + 0.028 * (systolicBP - 130)
      + 0.009 * (cholesterol - 200) + 0.022 * (glucose - 110) + 0.95 * smoker));

    const stroke = bern(sigmoid(-2.0 + 0.06 * (age - 50) + 1.1 * hypertension + 0.9 * heart + 0.012 * (glucose - 110)
      + 0.04 * (bmi - 27) + 0.6 * smoker));

    // Kidney disease is driven by age, blood pressure and diabetes, then shows up in lab markers.
    const kidney = bern(sigmoid(-2.3 + 0.04 * (age - 50) + 0.03 * (systolicBP - 130) + 1.3 * diabetes));
    const creatinine = +clamp(normal(kidney ? 1.7 : 1.0, kidney ? 0.7 : 0.3), 0.4, 8).toFixed(2);
    const haemoglobin = +clamp(normal(kidney ? 12.0 : (sex ? 14.4 : 13.0), 1.5), 6, 18).toFixed(1);
    const albumin = Math.round(clamp(normal(kidney ? 120 : 30, kidney ? 100 : 30), 2, 900));

    out.push({
      pseudoId: `PT-${sha256(`${hospital.code}-${i}-medchain`).slice(0, 10).toUpperCase()}`,
      hospital: hospital.code,
      features: {
        age, sex, bmi, systolicBP, cholesterol, glucose, insulin, smoker, familyHistory,
        hypertension, heartDisease: heart, diabetic: diabetes, creatinine, haemoglobin, albumin,
      },
      labels: { heart, diabetes, stroke, kidney },
      split: rand() < 0.2 ? 'test' : 'train',
      consent: {
        research: rand() < 0.85,
        sharedWith: rand() < 0.3 ? [others[Math.floor(rand() * others.length)]] : [],
      },
    });
  }
  return out;
}

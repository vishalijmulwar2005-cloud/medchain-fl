import { useCallback, useEffect, useState } from 'react';
import { useStore } from '../store/useStore.js';

const BASE = `${import.meta.env.VITE_API_URL || ''}/api`;

export async function api(path, { method = 'GET', body } = {}) {
  const { actor } = useStore.getState();
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-actor-name': actor.name,
        'x-actor-role': actor.role,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the API. Start the server with "npm run dev" inside /server.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Loads data on mount and whenever deps change; returns { data, error, loading, reload }.
export function useApi(path, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const load = useCallback(async () => {
    if (!path) return;
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await api(path);
      setState({ data, error: null, loading: false });
    } catch (e) {
      setState({ data: null, error: e.message, loading: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}

export const pct = (n, d = 1) => (n == null ? '–' : `${(n * 100).toFixed(d)}%`);
export const short = (h, n = 10) => (h ? `${h.slice(0, n)}…${h.slice(-4)}` : '–');
export const timeAgo = (t) => {
  const s = Math.max(1, Math.round((Date.now() - new Date(t).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return new Date(t).toLocaleDateString();
};
// Disease list and measurement labels, fetched once from /api/diseases.
let catalogPromise = null;
export function useCatalog() {
  const catalog = useStore((s) => s.catalog);
  useEffect(() => {
    if (catalog || catalogPromise) return;
    catalogPromise = api('/diseases')
      .then((c) => useStore.getState().setCatalog(c))
      .catch(() => { catalogPromise = null; });
  }, [catalog]);
  return catalog;
}

// Shows a stored measurement the way a person would read it: "Yes", "Male", "146 mmHg".
export function formatMeasure(measures, key, value) {
  const m = measures?.[key];
  if (!m) return String(value);
  if (m.type === 'bool') return value ? 'Yes' : 'No';
  if (m.type === 'choice') return (m.options.find(([v]) => v === value) || [, value])[1];
  return m.unit ? `${value} ${m.unit}` : String(value);
}

// The order measurements are listed in on patient records.
export const MEASURE_ORDER = ['age', 'sex', 'bmi', 'systolicBP', 'hypertension', 'cholesterol', 'glucose', 'insulin',
  'creatinine', 'haemoglobin', 'albumin', 'smoker', 'familyHistory', 'heartDisease', 'diabetic'];
export const HOSPITAL_COLORS = { NCH: '#0E7C7B', VHI: '#2B59C3', WRC: '#B7791F', ACH: '#8E44AD' };

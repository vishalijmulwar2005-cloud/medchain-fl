import crypto from 'crypto';

// Deterministic JSON: object keys sorted so the same data always hashes the same.
export function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
}

export function sha256(input) {
  return crypto.createHash('sha256').update(typeof input === 'string' ? input : stableStringify(input)).digest('hex');
}

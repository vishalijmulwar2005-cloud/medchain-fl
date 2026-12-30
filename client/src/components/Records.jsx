import { formatMeasure, MEASURE_ORDER } from '../lib/api.js';

// A patient's measurements and diagnoses, labelled with units.
export function MeasureList({ features, labels, catalog }) {
  if (!catalog) return null;
  const keys = MEASURE_ORDER.filter((k) => features?.[k] !== undefined);
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3 lg:grid-cols-5">
        {keys.map((k) => (
          <div key={k}>
            <dt className="text-ink-soft">{catalog.measures[k]?.label || k}</dt>
            <dd className="font-semibold">{formatMeasure(catalog.measures, k, features[k])}</dd>
          </div>
        ))}
      </dl>
      {labels && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3 text-sm">
          <span className="text-ink-soft">Recorded diagnoses:</span>
          {catalog.diseases.filter((d) => labels[d.key]).map((d) => (
            <span key={d.key} className="rounded px-2 py-0.5 text-xs font-semibold text-white" style={{ background: d.color }}>{d.short}</span>
          ))}
          {!catalog.diseases.some((d) => labels[d.key]) && <span className="font-medium">None</span>}
        </div>
      )}
    </>
  );
}

// Tab row for picking which disease model to work with.
export function DiseaseTabs({ catalog, value, onChange, disabled }) {
  if (!catalog) return null;
  return (
    <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Disease model">
      {catalog.diseases.map((d) => {
        const on = d.key === value;
        return (
          <button
            key={d.key}
            role="tab"
            aria-selected={on}
            disabled={disabled && !on}
            onClick={() => onChange(d.key)}
            className={`flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-40 ${
              on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-soft hover:text-ink'}`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
            {d.name}
          </button>
        );
      })}
    </div>
  );
}

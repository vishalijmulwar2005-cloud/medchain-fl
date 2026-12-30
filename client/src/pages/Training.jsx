
import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import {
  Play, RotateCcw, Square, BrainCircuit,
  ShieldCheck, Activity, Fingerprint,
  Settings2, Users, LockKeyhole
} from 'lucide-react';

import { api, useApi, pct, useCatalog } from '../lib/api.js';
import { useStore } from '../store/useStore.js';
import FederationDiagram from '../components/FederationDiagram.jsx';
import { DiseaseTabs } from '../components/Records.jsx';
import {
  PageHeader, Panel, Button, Field, Hash,
  Empty, ErrorNote, inputClass
} from '../components/ui.jsx';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const PHASES = [
  'Hospitals training locally',
  'Clipping and adding noise',
  'Averaging updates',
  'Mining the ledger block'
];

function Slider({ label, value, onChange, min, max, step, format = (v) => v }) {
  return (
    <Field label={label} hint={format(value)}>
      <input
        type="range"
        className="w-full accent-blue-600"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </Field>
  );
}

function Predictor({ disease, catalog, version }) {
  const defaults = () =>
    Object.fromEntries(
      disease.features.map((k) => [k, catalog.measures[k].default])
    );

  const [f, setF] = useState(defaults);
  const [out, setOut] = useState(null);
  const [err, setErr] = useState(null);

  async function run() {
    try {
      setErr(null);
      setOut(
        await api('/training/predict', {
          method: 'POST',
          body: { disease: disease.key, features: f }
        })
      );
    } catch (e) {
      setErr(e.message);
    }
  }

  const maxAbs = out
    ? Math.max(...out.contributions.map((c) => Math.abs(c.value)), 0.01)
    : 1;

  return (
    <Panel title={`Patient risk assessment — ${disease.name}`}>
      <p className="mb-6 text-xs text-slate-400">
        Enter patient parameters to estimate risk using the current shared model.
      </p>

      <div className="grid gap-7 xl:grid-cols-2">
        <div>
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Users size={17} />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Patient parameters
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {disease.features.map((k) => {
              const m = catalog.measures[k];

              return (
                <Field key={k} label={m.label} hint={m.unit}>
                  {m.type === 'bool' || m.type === 'choice' ? (
                    <select
                      className={inputClass}
                      value={f[k]}
                      onChange={(e) =>
                        setF({ ...f, [k]: Number(e.target.value) })
                      }
                    >
                      {(m.options || [[0, 'No'], [1, 'Yes']]).map(([v, l]) => (
                        <option key={v} value={v}>{l}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      className={inputClass}
                      value={f[k]}
                      onChange={(e) =>
                        setF({ ...f, [k]: e.target.value })
                      }
                    />
                  )}
                </Field>
              );
            })}
          </div>

          <Button className="mt-5 w-full" onClick={run}>
            <Activity size={16} /> Estimate risk
          </Button>

          {err && (
            <p className="mt-3 text-sm text-red-600">{err}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <BrainCircuit size={17} />
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              Prediction results
            </h3>
          </div>

          {out ? (
            <>
              <p className="text-xs text-slate-500">
                {disease.name} risk · Model version {out.modelVersion}
              </p>

              <p className={`mt-3 text-5xl font-extrabold tracking-tight ${
                out.risk >= 0.5 ? 'text-red-600' : 'text-emerald-600'
              }`}>
                {pct(out.risk, 0)}
              </p>

              {version === 0 && (
                <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-700">
                  This model is untrained, so every patient scores 50%.
                  Run a few rounds first.
                </p>
              )}

              <div className="mt-6">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Feature contributions
                </p>

                <ul className="space-y-3">
                  {out.contributions.map((c) => (
                    <li
                      key={c.feature}
                      className="grid grid-cols-[110px_1fr] items-center gap-3 text-xs"
                    >
                      <span className="text-slate-600">
                        {catalog.measures[c.feature].label}
                      </span>

                      <span className="relative h-3 rounded-full bg-slate-200">
                        <span
                          className={`absolute top-0 h-3 rounded-full ${
                            c.value >= 0
                              ? 'left-1/2 bg-red-500/75'
                              : 'right-1/2 bg-emerald-500/75'
                          }`}
                          style={{
                            width: `${(Math.abs(c.value) / maxAbs) * 50}%`
                          }}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-5 text-[11px] leading-relaxed text-slate-400">
                Red raises risk, green lowers it. Not medical advice:
                the model was trained on synthetic data.
              </p>
            </>
          ) : (
            <Empty>
              Enter a patient profile and estimate their {disease.name.toLowerCase()} risk with the current shared model.
            </Empty>
          )}
        </div>
      </div>
    </Panel>
  );
}

function Metric({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>
          <Icon size={17} />
        </div>
      </div>
      <p className="mt-4 truncate text-xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default function Training() {
  const { actor, toast } = useStore();
  const catalog = useCatalog();

  const [diseaseKey, setDiseaseKey] = useState('heart');

  const rounds = useApi(
    `/training/rounds?disease=${diseaseKey}`,
    [diseaseKey]
  );

  const model = useApi(
    `/training/model?disease=${diseaseKey}`,
    [diseaseKey]
  );

  const hospitals = useApi('/hospitals');

  const [cfg, setCfg] = useState({
    epochs: 3,
    learningRate: 0.1,
    dpEnabled: true,
    noiseMultiplier: 1,
    clipNorm: 0.5
  });

  const [count, setCount] = useState(5);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(null);
  const [error, setError] = useState(null);
  const [stopFlag] = useState({ stop: false });

  const disease = catalog?.diseases.find((d) => d.key === diseaseKey);
  const isAdmin = actor.role === 'admin';
  const data = rounds.data || [];
  const last = data[data.length - 1];

  const inactive = (hospitals.data || [])
    .filter((h) => !h.active)
    .map((h) => h.code);

  const set = (k) => (v) =>
    setCfg((c) => ({ ...c, [k]: v }));

  async function runRounds() {
    setError(null);
    setRunning(true);
    stopFlag.stop = false;

    try {
      for (let i = 0; i < count && !stopFlag.stop; i += 1) {
        let p = 0;

        setPhase(`Round ${i + 1} of ${count}: ${PHASES[0]}`);

        const ticker = setInterval(() => {
          p = Math.min(p + 1, 3);
          setPhase(`Round ${i + 1} of ${count}: ${PHASES[p]}`);
        }, 450);

        try {
          await Promise.all([
            api('/training/round', {
              method: 'POST',
              body: { ...cfg, disease: diseaseKey }
            }),
            wait(1800)
          ]);
        } finally {
          clearInterval(ticker);
        }

        await rounds.reload();
      }

      await model.reload();

      toast(`${disease.name} training finished. Each round was recorded on the ledger.`);
    } catch (e) {
      setError(e.message);
    }

    setRunning(false);
    setPhase(null);
  }

  async function reset() {
    if (!window.confirm(
      `Reset the ${disease.name.toLowerCase()} model to zero? Past rounds stay on the ledger.`
    )) return;

    try {
      await api('/training/reset', {
        method: 'POST',
        body: { disease: diseaseKey }
      });

      await Promise.all([rounds.reload(), model.reload()]);

      toast(`${disease.name} model reset. The reset is recorded on the ledger.`);
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  const eps =
    cfg.dpEnabled && cfg.noiseMultiplier > 0
      ? Math.sqrt(2 * Math.log(1.25 / 1e-5)) / cfg.noiseMultiplier
      : null;

  return (
    <>
      <PageHeader title="Federated Training">
        Train disease prediction models across participating hospitals.
        Monitor model performance, privacy protection and individual hospital contributions.
      </PageHeader>

      <DiseaseTabs
        catalog={catalog}
        value={diseaseKey}
        onChange={setDiseaseKey}
        disabled={running}
      />

      {disease && (
        <div className="mb-6 mt-2 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
          <div className="flex items-start gap-3">
            <BrainCircuit size={19} className="mt-0.5 shrink-0 text-blue-600" />
            <div>
              <p className="text-sm font-bold text-blue-900">
                {disease.name} model
              </p>
              <p className="mt-1 text-xs leading-relaxed text-blue-800">
                {disease.description} Uses{' '}
                {disease.features.map((k) =>
                  catalog.measures[k].label.toLowerCase()
                ).join(', ')}.
              </p>
            </div>
          </div>
        </div>
      )}

      <ErrorNote message={error || rounds.error} />

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">

        {/* Training configuration */}
        <Panel title="Training configuration">
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-blue-50 p-3">
            <Settings2 size={18} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-900">
              Configure training parameters
            </span>
          </div>

          <div className="space-y-6">
            <Slider
              label="Local epochs"
              value={cfg.epochs}
              onChange={set('epochs')}
              min={1}
              max={10}
              step={1}
            />

            <Slider
              label="Learning rate"
              value={cfg.learningRate}
              onChange={set('learningRate')}
              min={0.01}
              max={0.5}
              step={0.01}
              format={(v) => v.toFixed(2)}
            />

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-800">
                    Differential privacy
                  </span>
                </div>

                <input
                  type="checkbox"
                  className="h-4 w-4 accent-blue-600"
                  checked={cfg.dpEnabled}
                  onChange={(e) => set('dpEnabled')(e.target.checked)}
                />
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                Apply privacy protection to hospital model updates.
              </p>
            </div>

            <div className={cfg.dpEnabled ? 'space-y-6' : 'pointer-events-none space-y-6 opacity-40'}>
              <Slider
                label="Noise multiplier"
                value={cfg.noiseMultiplier}
                onChange={set('noiseMultiplier')}
                min={0.1}
                max={3}
                step={0.1}
                format={(v) => v.toFixed(1)}
              />

              <Slider
                label="Clipping norm"
                value={cfg.clipNorm}
                onChange={set('clipNorm')}
                min={0.1}
                max={2}
                step={0.1}
                format={(v) => v.toFixed(1)}
              />

              <div className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <LockKeyhole size={15} className="text-emerald-600" />
                  Privacy budget estimate
                </div>
                <p className="mt-2 text-lg font-bold text-slate-900">
                  ε ≈ {eps ? eps.toFixed(2) : '∞'}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                  δ = 10⁻⁵. More noise means lower ε and stronger privacy,
                  but a less accurate model.
                </p>
              </div>
            </div>

            <Slider
              label="Rounds to run"
              value={count}
              onChange={setCount}
              min={1}
              max={20}
              step={1}
            />

            {isAdmin ? (
              <div className="flex gap-2 border-t border-slate-100 pt-5">
                {running ? (
                  <Button
                    variant="danger"
                    className="flex-1"
                    onClick={() => { stopFlag.stop = true; }}
                  >
                    <Square size={15} /> Stop after this round
                  </Button>
                ) : (
                  <Button
                    className="flex-1"
                    onClick={runRounds}
                    disabled={!disease}
                  >
                    <Play size={15} />
                    Run {count} {count === 1 ? 'round' : 'rounds'}
                  </Button>
                )}

                <Button
                  variant="ghost"
                  onClick={reset}
                  disabled={running || !disease}
                  aria-label="Reset this disease model"
                >
                  <RotateCcw size={15} />
                </Button>
              </div>
            ) : (
              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                Switch to Consortium Admin to start training.
              </p>
            )}
          </div>
        </Panel>

        {/* Federation overview */}
        <div className="space-y-5">
          <Panel title="Federated network">
            <p className="mb-5 text-xs text-slate-400">
              Visual representation of distributed hospital training and model aggregation.
            </p>

            <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50/50 p-3 sm:p-5">
              <FederationDiagram
                running={running}
                inactive={inactive}
                blocks={Math.max(3, Math.min(data.length + 2, 9))}
                phase={
                  phase ||
                  (last
                    ? `${disease?.short} model version ${last.round}, accuracy ${pct(last.global.accuracy)}`
                    : `${disease?.name || ''} model ready to train`)
                }
              />
            </div>

            {running && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-xs font-semibold text-blue-700">
                <Activity size={16} className="animate-pulse" />
                {phase}
              </div>
            )}
          </Panel>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Metric
              label="Accuracy"
              value={pct(last?.global.accuracy)}
              icon={Activity}
              color="bg-blue-50 text-blue-600"
            />
            <Metric
              label="F1 score"
              value={pct(last?.global.f1)}
              icon={BrainCircuit}
              color="bg-violet-50 text-violet-600"
            />
            <Metric
              label="Privacy spent (ε)"
              value={model.data?.cumulativeEpsilon ? model.data.cumulativeEpsilon.toFixed(1) : '0'}
              icon={ShieldCheck}
              color="bg-emerald-50 text-emerald-600"
            />
            <Metric
              label="Model fingerprint"
              value={model.data?.hash ? <Hash value={model.data.hash} n={8} /> : '—'}
              icon={Fingerprint}
              color="bg-amber-50 text-amber-600"
            />
          </div>
        </div>
      </div>

      {/* Performance charts */}
      <div className="mt-7 grid gap-6 xl:grid-cols-2">
        <Panel title="Accuracy and loss">
          <p className="mb-4 text-xs text-slate-400">
            Model performance across completed training rounds.
          </p>

          {data.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.map((r) => ({
                    round: r.round,
                    accuracy: +(r.global.accuracy * 100).toFixed(1),
                    loss: +r.global.loss.toFixed(3)
                  }))}
                  margin={{ top: 5, right: 10, left: -15, bottom: 0 }}
                >
                  <CartesianGrid stroke="#E9EEF5" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="round" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="a" domain={[40, 100]} unit="%" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="l" orientation="right" domain={[0, 'auto']} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                    labelFormatter={(l) => `Round ${l}`}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                  <Line yAxisId="a" dataKey="accuracy" name="Accuracy (%)" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line yAxisId="l" dataKey="loss" name="Loss" stroke="#E05A4F" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty>Run a round to start the chart for this disease.</Empty>
          )}
        </Panel>

        <Panel title="Privacy budget">
          <p className="mb-4 text-xs text-slate-400">
            Cumulative differential privacy expenditure across training rounds.
          </p>

          {data.length ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.map((r) => ({
                    round: r.round,
                    eps: +(r.cumulativeEpsilon || 0).toFixed(2)
                  }))}
                  margin={{ top: 5, right: 10, left: -15, bottom: 0 }}
                >
                  <CartesianGrid stroke="#E9EEF5" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="round" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
                    labelFormatter={(l) => `Round ${l}`}
                    formatter={(v) => [v, 'Cumulative ε']}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="eps"
                    stroke="#D18A25"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty>
              ε adds up with every private round. Rounds without privacy add nothing, but give no guarantee.
            </Empty>
          )}
        </Panel>
      </div>

      {/* Hospital contributions */}
      {last && (
        <Panel
          title={`Hospital contributions — Round ${last.round}`}
          className="mt-7"
          aside={
            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              Ledger block #{last.blockIndex}
            </span>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-4 font-semibold">Hospital</th>
                  <th className="font-semibold">Patients used</th>
                  <th className="font-semibold">Local accuracy</th>
                  <th className="font-semibold">Update size</th>
                  <th className="font-semibold">Clipped</th>
                  <th className="font-semibold">Fingerprint</th>
                </tr>
              </thead>

              <tbody>
                {last.participants.map((p) => (
                  <tr
                    key={p.hospital}
                    className="border-b border-slate-50 transition hover:bg-slate-50 last:border-0"
                  >
                    <td className="py-4 font-semibold text-slate-800">
                      {p.hospital}
                    </td>
                    <td className="text-slate-600">{p.samples}</td>
                    <td className="font-semibold text-slate-700">
                      {pct(p.localAccuracy)}
                    </td>
                    <td className="text-slate-600">{p.updateNorm.toFixed(3)}</td>
                    <td>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        p.clipped
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {p.clipped ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td><Hash value={p.updateHash} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Only these weight updates left each hospital. The fingerprints
            are stored on the ledger so any hospital can later prove what it contributed.
          </p>
        </Panel>
      )}

      {/* Risk predictor */}
      {disease && (
        <div className="mt-7">
          <Predictor
            key={disease.key}
            disease={disease}
            catalog={catalog}
            version={model.data?.version ?? 0}
          />
        </div>
      )}
    </>
  );
}


import { Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import {
  Building2, Users, BrainCircuit, Blocks,
  Activity, ShieldCheck, ArrowUpRight,
  Database, LockKeyhole
} from 'lucide-react';

import { useApi, pct, timeAgo, useCatalog } from '../lib/api.js';
import {
  PageHeader, Panel, Empty, ErrorNote,
  StatusDot, blockTypeName
} from '../components/ui.jsx';

function Figure({ label, value, note, icon: Icon, color }) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <div className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </div>
      {note && (
        <p className="mt-2 text-xs font-medium text-slate-400">{note}</p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const stats = useApi('/stats');
  const rounds = useApi('/training/rounds');
  const models = useApi('/training/models');
  const audit = useApi('/audit?limit=8');
  const catalog = useCatalog();
  const s = stats.data;

  const chartData = [];
  (rounds.data || []).forEach((r) => {
    const row = chartData[r.round - 1] ||
      (chartData[r.round - 1] = { round: r.round });
    row[r.disease] = +(r.global.accuracy * 100).toFixed(1);
  });

  return (
    <>
      <PageHeader title="Dashboard">
        Monitor your healthcare network, federated learning activity and data security.
      </PageHeader>

      <ErrorNote message={stats.error} />

      {/* Overview Banner */}
      {s && (
        <div className="relative mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-[#142b50] to-[#1d4e89] p-6 text-white shadow-lg sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                Network Overview
              </span>
              <span className="flex items-center gap-1.5 text-xs text-blue-100">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Platform statistics
              </span>
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Privacy-first healthcare collaboration
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-blue-100">
              {s.rounds} federated training rounds completed using{' '}
              {s.consenting.toLocaleString()} consenting patients.
              Patient records remain with their respective hospitals.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/console/training"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-900 transition hover:bg-blue-50"
              >
                Explore training <ArrowUpRight size={15} />
              </Link>
              <Link
                to="/console/ledger"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                View ledger
              </Link>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-10 -top-16 opacity-[0.09]">
            <ShieldCheck size={270} strokeWidth={1} />
          </div>
        </div>
      )}

      {/* Statistics */}
      {s && (
        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Network statistics
            </h2>
            <span className="text-xs text-slate-400">
              Current overview
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Figure
              label="Active hospitals"
              value={`${s.activeHospitals} / ${s.hospitals}`}
              note="Participating institutions"
              icon={Building2}
              color="bg-blue-50 text-blue-600"
            />
            <Figure
              label="Consenting patients"
              value={s.consenting.toLocaleString()}
              note={`Out of ${s.patients.toLocaleString()} total patients`}
              icon={Users}
              color="bg-emerald-50 text-emerald-600"
            />
            <Figure
              label="Models trained"
              value={`${s.modelsTrained} / ${s.modelsTotal}`}
              note={s.accuracy != null ? `Average accuracy ${pct(s.accuracy)}` : 'No models trained yet'}
              icon={BrainCircuit}
              color="bg-violet-50 text-violet-600"
            />
            <Figure
              label="Ledger blocks"
              value={s.blocks}
              note={s.chainValid ? 'All hashes verified' : `Issue at block ${s.firstInvalid}`}
              icon={Blocks}
              color="bg-amber-50 text-amber-600"
            />
          </div>
        </section>
      )}

      {/* Charts and Ledger */}
      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">

        <Panel
          title="Federated learning performance"
          aside={
            <Link
              to="/console/training"
              className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
            >
              View training <ArrowUpRight size={14} />
            </Link>
          }
        >
          <p className="mb-5 text-xs text-slate-400">
            Model accuracy across training rounds, grouped by disease.
          </p>

          {rounds.data?.length && catalog ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.filter(Boolean)} margin={{ top: 5, right: 12, left: -15, bottom: 0 }}>
                  <CartesianGrid stroke="#E9EEF5" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="round" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[40, 100]} tick={{ fontSize: 11, fill: '#94A3B8' }} unit="%" axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px'
                    }}
                    formatter={(v, n) => [
                      `${v}%`,
                      catalog.diseases.find((d) => d.key === n)?.name || n
                    ]}
                    labelFormatter={(l) => `Round ${l}`}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
                    formatter={(n) => catalog.diseases.find((d) => d.key === n)?.name || n}
                  />
                  {catalog.diseases.filter((d) =>
                    rounds.data.some((r) => r.disease === d.key)
                  ).map((d) => (
                    <Line
                      key={d.key}
                      type="monotone"
                      dataKey={d.key}
                      stroke={d.color}
                      strokeWidth={2.5}
                      dot={{ r: 3, strokeWidth: 0 }}
                      activeDot={{ r: 5 }}
                      connectNulls
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <Empty
              action={
                <Link to="/console/training" className="font-semibold text-blue-600 hover:underline">
                  Go to federated training
                </Link>
              }
            >
              No training rounds yet. Run a few rounds to see the shared model improve.
            </Empty>
          )}
        </Panel>

        <Panel
          title="Blockchain ledger"
          tone="ledger"
          aside={
            <Link
              to="/console/ledger"
              className="flex items-center gap-1 text-xs font-bold text-amber-700 hover:underline"
            >
              Explorer <ArrowUpRight size={14} />
            </Link>
          }
        >
          {s && (
            <>
              <div className="mb-5 rounded-xl border border-amber-100 bg-amber-50/70 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-amber-600">
                    <Database size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Blockchain status</p>
                    <p className="text-sm font-bold text-slate-900">
                      {s.chainValid ? 'Chain integrity verified' : 'Integrity issue detected'}
                    </p>
                  </div>
                </div>
                <StatusDot tone={s.chainValid ? 'ok' : 'bad'}>
                  {s.chainValid ? 'All hashes verified' : `Tampering detected at block ${s.firstInvalid}`}
                </StatusDot>
              </div>

              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Block distribution
              </p>

              <ul className="space-y-3 text-sm">
                {Object.entries(s.blockTypes).sort((a, b) => b[1] - a[1]).map(([t, c]) => (
                  <li key={t} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
                    <span className="text-slate-500">{blockTypeName(t)}</span>
                    <span className="font-bold text-slate-800">{c}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                <LockKeyhole size={16} className="shrink-0 text-emerald-600" />
                {s.deniedAccess} record requests denied by patient consent.
              </div>
            </>
          )}
        </Panel>
      </div>

      {/* Disease Models */}
      {catalog && models.data && (
        <Panel
          title="Disease model performance"
          className="mt-7"
          aside={
            <Link to="/console/training" className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline">
              Manage models <ArrowUpRight size={14} />
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-4 font-semibold">Disease</th>
                  <th className="font-semibold">Version</th>
                  <th className="font-semibold">Accuracy</th>
                  <th className="font-semibold">F1 score</th>
                  <th className="font-semibold">Privacy (ε)</th>
                </tr>
              </thead>
              <tbody>
                {models.data.map((m) => {
                  const d = catalog.diseases.find((x) => x.key === m.disease);
                  return (
                    <tr key={m.disease} className="border-b border-slate-50 transition hover:bg-slate-50/80 last:border-0">
                      <td className="py-4 font-semibold text-slate-800">
                        <span
                          className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                          style={{ background: d?.color }}
                        />
                        {d?.name}
                      </td>
                      <td className="text-slate-500">
                        {m.version || <span className="text-slate-400">Not trained</span>}
                      </td>
                      <td className="font-semibold text-slate-700">{pct(m.accuracy)}</td>
                      <td className="text-slate-600">{pct(m.f1)}</td>
                      <td className="text-slate-600">
                        {m.cumulativeEpsilon ? m.cumulativeEpsilon.toFixed(1) : '0'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {/* Recent Activity */}
      <Panel
        title="Recent activity"
        className="mt-7"
        aside={
          <Link
            to="/console/audit"
            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
          >
            Full audit trail <ArrowUpRight size={14} />
          </Link>
        }
      >
        {audit.data?.length ? (
          <ul className="divide-y divide-slate-100">
            {audit.data.map((a) => (
              <li key={a._id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Activity size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">
                      {a.actor}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {a.action.replaceAll('_', ' ').toLowerCase()}
                    </p>
                    <p className="mt-1 truncate font-mono text-[10px] text-slate-400">
                      {a.resource}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {a.status !== 'success' && (
                    <StatusDot tone="bad">{a.status}</StatusDot>
                  )}
                  <span className="text-xs text-slate-400">
                    {timeAgo(a.createdAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Nothing has happened yet.</Empty>
        )}
      </Panel>
    </>
  );
}

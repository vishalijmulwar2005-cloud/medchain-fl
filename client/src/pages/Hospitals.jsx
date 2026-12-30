
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';

import {
  Building2, Users, Activity, MapPin,
  Database, ArrowUpRight
} from 'lucide-react';

import { api, useApi, pct, useCatalog } from '../lib/api.js';
import { useStore } from '../store/useStore.js';
import {
  PageHeader, Panel, Hash, ErrorNote,
  Button, StatusDot
} from '../components/ui.jsx';

export default function Hospitals() {
  const { data, error, reload } = useApi('/hospitals');
  const { actor, toast } = useStore();
  const catalog = useCatalog();

  async function toggle(code) {
    try {
      const h = await api(`/hospitals/${code}/toggle`, { method: 'PATCH' });
      toast(`${h.name} ${h.active ? 'rejoined' : 'paused'}. Recorded on the ledger.`);
      reload();
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  return (
    <>
      <PageHeader title="Hospital Network">
        Explore participating hospitals, patient statistics and federated learning nodes across the healthcare consortium.
      </PageHeader>

      <ErrorNote message={error} />

      {data && (
        <>
          {/* Overview */}
          <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                label: 'Total hospitals',
                value: data.length,
                icon: Building2,
                color: 'bg-blue-50 text-blue-600'
              },
              {
                label: 'Active hospitals',
                value: data.filter((h) => h.active).length,
                icon: Activity,
                color: 'bg-emerald-50 text-emerald-600'
              },
              {
                label: 'Total patients',
                value: data.reduce((sum, h) => sum + h.patients, 0).toLocaleString(),
                icon: Users,
                color: 'bg-violet-50 text-violet-600'
              }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">
                      {item.label}
                    </span>
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                      <Icon size={19} />
                    </div>
                  </div>
                  <p className="mt-4 text-3xl font-bold text-slate-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Hospital Cards */}
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Participating hospitals
            </h2>
            <span className="text-xs text-slate-400">
              {data.length} network nodes
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {data.map((h) => (
              <article
                key={h.code}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="h-1.5" style={{ background: h.color }} />

                <div className="p-5 sm:p-6">
                  {/* Hospital heading */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Building2 size={21} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900">
                          {h.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={12} />
                          {h.type}, {h.city}
                        </p>
                      </div>
                    </div>

                    <StatusDot tone={h.active ? 'ok' : 'idle'}>
                      {h.active ? 'Training' : 'Paused'}
                    </StatusDot>
                  </div>

                  {/* Hospital statistics */}
                  <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4">
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">Patients</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">{h.patients}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">Consented</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">
                        {pct(h.consenting / h.patients, 0)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">Avg. age</p>
                      <p className="mt-1 text-lg font-bold text-slate-900">{h.avgAge}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Smoker rate</span>
                    <span className="font-bold text-slate-800">{pct(h.smokerRate, 0)}</span>
                  </div>

                  {/* Disease distribution */}
                  {catalog && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Disease distribution
                      </h4>

                      <div className="space-y-3">
                        {catalog.diseases.map((d) => (
                          <div key={d.key}>
                            <div className="mb-1.5 flex items-center justify-between">
                              <span className="text-xs font-medium text-slate-600">
                                {d.name}
                              </span>
                              <span className="text-xs font-bold text-slate-800">
                                {pct(h.caseRates?.[d.key], 0)}
                              </span>
                            </div>

                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${Math.min((h.caseRates?.[d.key] || 0) * 100, 100)}%`,
                                  background: d.color
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Node address */}
                  <div className="mt-5 rounded-xl border border-slate-100 bg-white p-3">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Database size={14} />
                      Blockchain node address
                    </div>
                    <Hash value={h.nodeAddress} n={12} />
                  </div>

                  {/* Admin action */}
                  {actor.role === 'admin' && (
                    <Button
                      variant="ghost"
                      className="mt-5 w-full"
                      onClick={() => toggle(h.code)}
                    >
                      {h.active ? 'Pause this node' : 'Resume training'}
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Comparison chart */}
          <Panel
            title="Hospital disease distribution"
            className="mt-7"
          >
            <p className="mb-5 text-xs text-slate-400">
              Comparison of disease case rates across participating hospitals.
            </p>

            <div className="grid items-center gap-6 xl:grid-cols-[0.85fr_1.15fr]">
              <div className="rounded-xl bg-blue-50/70 p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600">
                  <Activity size={20} />
                </div>

                <h3 className="text-sm font-bold text-slate-900">
                  Why federated learning?
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Hospitals serve different populations. A cardiac institute
                  may see older patients with more heart disease and stroke
                  than a rural clinic. This is called non-IID data.
                  Federated learning learns from all participating hospitals
                  without transferring individual patient records.
                </p>
              </div>

              <div className="h-72 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.map((h) => ({
                      name: h.code,
                      ...Object.fromEntries(
                        Object.entries(h.caseRates || {}).map(([k, v]) => [
                          k,
                          +(v * 100).toFixed(1)
                        ])
                      )
                    }))}
                    margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid stroke="#E9EEF5" strokeDasharray="4 4" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      unit="%"
                      tick={{ fontSize: 11, fill: '#94A3B8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px'
                      }}
                      formatter={(v, n) => [
                        `${v}%`,
                        catalog?.diseases.find((d) => d.key === n)?.name || n
                      ]}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
                      formatter={(n) =>
                        catalog?.diseases.find((d) => d.key === n)?.short || n
                      }
                    />
                    {catalog?.diseases.map((d) => (
                      <Bar
                        key={d.key}
                        dataKey={d.key}
                        fill={d.color}
                        radius={[4, 4, 0, 0]}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Panel>
        </>
      )}
    </>
  );
}


import { useState } from 'react';
import { Activity, ShieldCheck, ShieldX, Clock3, FileSearch } from 'lucide-react';
import { useApi } from '../lib/api.js';
import {
  PageHeader,
  Panel,
  Empty,
  ErrorNote,
  StatusDot,
  inputClass
} from '../components/ui.jsx';

const ACTIONS = [
  '',
  'FL_ROUND',
  'FL_RESET',
  'CONSENT_UPDATED',
  'RECORD_ACCESS',
  'NODE_JOINED',
  'NODE_PAUSED',
  'TAMPER_SIMULATED',
  'BLOCK_RESTORED'
];

const label = (a) =>
  a.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export default function Audit() {
  const [action, setAction] = useState('');
  const [status, setStatus] = useState('');

  const { data, error } = useApi(
    `/audit?limit=200${action ? `&action=${action}` : ''}${status ? `&status=${status}` : ''}`,
    [action, status]
  );

  const successCount = data?.filter((a) => a.status === 'success').length || 0;
  const deniedCount = data?.filter((a) => a.status === 'denied').length || 0;
  const failedCount = data?.filter((a) => a.status === 'failed').length || 0;

  return (
    <>
      <PageHeader title="Audit trail">
        Monitor system activity and track who performed each action,
        when it happened and its outcome. Data-changing activities
        are linked to their corresponding blockchain records.
      </PageHeader>

      <ErrorNote message={error} />

      {/* Overview cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-soft">
              TOTAL ENTRIES
            </span>
            <Activity size={18} className="text-ink-faint" />
          </div>
          <p className="mt-3 text-2xl font-bold text-ink">
            {data?.length ?? 0}
          </p>
          <p className="mt-1 text-xs text-ink-faint">
            Matching audit records
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-soft">
              SUCCESSFUL
            </span>
            <ShieldCheck size={18} className="text-teal" />
          </div>
          <p className="mt-3 text-2xl font-bold text-teal">
            {successCount}
          </p>
          <p className="mt-1 text-xs text-ink-faint">
            Completed actions
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-soft">
              DENIED
            </span>
            <ShieldX size={18} className="text-alarm" />
          </div>
          <p className="mt-3 text-2xl font-bold text-alarm">
            {deniedCount}
          </p>
          <p className="mt-1 text-xs text-ink-faint">
            Access or actions denied
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-soft">
              FAILED
            </span>
            <FileSearch size={18} className="text-amber-deep" />
          </div>
          <p className="mt-3 text-2xl font-bold text-ink">
            {failedCount}
          </p>
          <p className="mt-1 text-xs text-ink-faint">
            Unsuccessful operations
          </p>
        </div>
      </div>

      {/* Audit records */}
      <Panel
        title="Activity records"
        aside={
          <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft">
            {data?.length ?? 0} entries
          </span>
        }
      >
        {/* Filters */}
        <div className="mb-5 grid gap-3 rounded-xl bg-paper p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-soft">
              FILTER BY ACTION
            </label>
            <select
              className={inputClass}
              value={action}
              onChange={(e) => setAction(e.target.value)}
              aria-label="Filter by action"
            >
              {ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a ? label(a) : 'All actions'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-soft">
              FILTER BY OUTCOME
            </label>
            <select
              className={inputClass}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filter by outcome"
            >
              <option value="">All outcomes</option>
              <option value="success">Success</option>
              <option value="denied">Denied</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-paper/70 text-xs text-ink-soft">
                  <th className="rounded-l-lg px-3 py-3 font-semibold">
                    DATE & TIME
                  </th>
                  <th className="px-3 py-3 font-semibold">USER</th>
                  <th className="px-3 py-3 font-semibold">ROLE</th>
                  <th className="px-3 py-3 font-semibold">ACTION</th>
                  <th className="px-3 py-3 font-semibold">RESOURCE</th>
                  <th className="px-3 py-3 font-semibold">OUTCOME</th>
                  <th className="rounded-r-lg px-3 py-3 font-semibold">
                    BLOCK
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.map((a) => (
                  <tr
                    key={a._id}
                    className="border-b border-line/60 transition last:border-0 hover:bg-paper/50"
                  >
                    <td className="whitespace-nowrap px-3 py-4">
                      <div className="flex items-center gap-2 text-xs text-ink-soft">
                        <Clock3 size={14} className="shrink-0 text-ink-faint" />
                        {new Date(a.createdAt).toLocaleString()}
                      </div>
                    </td>

                    <td className="px-3 py-4 font-semibold text-ink">
                      {a.actor}
                    </td>

                    <td className="px-3 py-4">
                      <span className="rounded-md bg-paper px-2 py-1 text-xs font-medium capitalize text-ink-soft">
                        {a.role}
                      </span>
                    </td>

                    <td className="px-3 py-4 font-medium text-ink">
                      {label(a.action)}
                    </td>

                    <td className="px-3 py-4 font-mono text-xs text-ink-soft">
                      {a.resource}
                    </td>

                    <td className="px-3 py-4">
                      <StatusDot
                        tone={a.status === 'success' ? 'ok' : 'bad'}
                      >
                        {a.status}
                      </StatusDot>
                    </td>

                    <td className="px-3 py-4">
                      {a.blockIndex != null ? (
                        <span className="rounded-md bg-paper px-2 py-1 font-mono text-xs font-semibold text-ink">
                          #{a.blockIndex}
                        </span>
                      ) : (
                        <span className="text-ink-faint">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>
            No audit entries match these filters.
          </Empty>
        )}
      </Panel>
    </>
  );
}
